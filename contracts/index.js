// router for contracts

const express = require("express");
const zod = require("zod");
const { AppDataSource } = require("../database");
const { In } = require("typeorm");
const { CURRENT_STATUS } = require("../common");

const contractRouter = express.Router();

const CONTRACT_STATUS = {
    DRAFT: 1,
    ACTIVE: 2,
    CLOSED: 3,
};

const CONTRACT_PRIORITY = {
    LOW: 1,
    MEDIUM: 2,
    HIGH: 3,
};

const contractSchema = zod.object({
    title: zod.string().min(1).max(255),
    category: zod.string().min(1).max(255),
    location: zod.string().min(1).max(255),
    estimatedValue: zod.number().int().positive(),
    priority: zod.nativeEnum(CONTRACT_PRIORITY),
    expectedStartDate: zod.string().datetime({ offset: true }),
    status: zod.nativeEnum(CONTRACT_STATUS),
});

contractRouter.post("/", async (req, res) => {
    const validationResult = contractSchema.safeParse(req.body);

    if (!validationResult.success) {
        return res.status(400).json({
            error: validationResult.error.issues,
        });
    }

    const { expectedStartDate, ...rest } = validationResult.data;

    const contractRepository = AppDataSource.getRepository("Contract");

    const contract = contractRepository.create({
        ...rest,
        expectedStartDate: new Date(expectedStartDate),
    });

    const data = await contractRepository.save(contract);

    return res.status(201).json(data);
});

const paginationSchema = zod.object({
    page: zod.coerce.number().int().positive().default(1),
    limit: zod.coerce.number().int().positive().max(100).default(10),
});

contractRouter.get("/", async (req, res) => {
    const validationResult = paginationSchema.safeParse(req.query);

    if (!validationResult.success) {
        return res.status(400).json({ error: validationResult.error.issues });
    }

    const { page, limit } = validationResult.data;
    const skip = (page - 1) * limit;

    const contractRepository = AppDataSource.getRepository("Contract");

    const [items, total] = await contractRepository.findAndCount({
        skip,
        take: limit,
        order: { id: "DESC" },
    });

    return res.status(200).json({
        data: items,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    });
});

contractRouter.get("/:contractId", async (req, res) => {
    const contractId = Number(req.params.contractId);

    if (isNaN(contractId)) {
        return res.status(400).json({ error: "Invalid contract ID" });
    }

    const contractRepository = AppDataSource.getRepository("Contract");

    const contract = await contractRepository.findOne({ where: { id: contractId } });

    if (!contract) {
        return res.status(404).json({ error: "Contract not found" });
    }

    return res.status(200).json(contract);
});


contractRouter.get("/:contractId/recommendation", async (req, res) => {
    const contractId = Number(req.params.contractId);

    if (isNaN(contractId)) {
        return res.status(400).json({ error: "Invalid contract ID" });
    }

    const paginationResult = paginationSchema.safeParse(req.query);
    if (!paginationResult.success) {
        return res.status(400).json({ error: paginationResult.error.issues });
    }

    const { page, limit } = paginationResult.data;
    const skip = (page - 1) * limit;

    const contractRepository = AppDataSource.getRepository("Contract");
    const contract = await contractRepository.findOne({ where: { id: contractId } });

    if (!contract) {
        return res.status(404).json({ error: "Contract not found" });
    }

    const vendorRepository = AppDataSource.getRepository("Vendor");

    const [items, total] = await vendorRepository.findAndCount({
        where: { category: contract.category, currentStatus: CURRENT_STATUS.ACTIVE, operatingLocation: contract.location },
        order: { rating: "DESC" },
        skip,
        take: limit,
    });

    return res.status(200).json({
        data: items,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    });
});




contractRouter.post("/:contractId/compare-vendors", async (req, res) => {
    const vendorsIds = req.body.vendors;

    if (!Array.isArray(vendorsIds) || vendorsIds.length === 0) {
        return res.status(400).json({ error: "'vendors' must be a non-empty array of vendor IDs" });
    }

    const contractId = Number(req.params.contractId);

    if (isNaN(contractId)) {
        return res.status(400).json({ error: "Invalid contract ID" });
    }

    const contractRepository = AppDataSource.getRepository("Contract");
    const contract = await contractRepository.findOne({ where: { id: contractId } });

    if (!contract) {
        return res.status(404).json({ error: "Contract not found" });
    }

    const vendorRepository = AppDataSource.getRepository("Vendor");
    const vendors = await vendorRepository.find({
        where: { id: In(vendorsIds), currentStatus: CURRENT_STATUS.ACTIVE, category: contract.category,location: contract.location },
        take: 1,
        order: { rating: "DESC" },
    });

    if (vendors.length === 0) {
        return res.status(200).json({ response: "No active vendor found among the provided IDs" });
    }

    const best = vendors[0];
    const response = `Vendor ${best.name} is the best with a rating of ${best.rating}`;
    return res.status(200).json({ response });
});

module.exports = { contractRouter };
