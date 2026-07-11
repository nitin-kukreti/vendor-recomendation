
const express = require("express");

const zod = require("zod");
const { AppDataSource } = require("../database");
const { VENDOR_TYPE, CURRENT_STATUS } = require("../common");



const vendorRouter = express.Router();




const vendorSchema = zod.object({
    name: zod.string(),
    vendorType: zod.nativeEnum(VENDOR_TYPE),
    category: zod.string(),
    contactDetails: zod.string(),
    operatingLocation: zod.string(),
    rating: zod.number(),
    currentStatus: zod.nativeEnum(CURRENT_STATUS),
});

vendorRouter.post("/", async (req, res) => {
    const body = req.body; 
    // validate the request body 

    const validationResult = vendorSchema.safeParse(body);
    if (!validationResult.success) {
        return res.status(400).json({ error: validationResult.error });
    }

    const vendorRepository = AppDataSource.getRepository("Vendor");

    const vendor = vendorRepository.create(body);
    const data = await vendorRepository.save(vendor);
    
    res.status(200).send(data);
});



const vendorMetaSchema = zod.object({
    name: zod.string(),
    value: zod.string(),
});

const vendorMetaRequestSchema = zod.array(vendorMetaSchema)

vendorRouter.post("/:vendorId/attach-meta", async (req, res) => {
    const vendorId = Number(req.params.vendorId);

    const validationResult = vendorMetaRequestSchema.safeParse(req.body);

    if (!validationResult.success) {
        return res.status(400).json({
            error: validationResult.error.issues,
        });
    }

    const vendorRepository = AppDataSource.getRepository("Vendor");

    const vendor = await vendorRepository.findOne({
        where: { id: vendorId },
    });

    if (!vendor) {
        return res.status(404).send("Vendor not found");
    }

    vendor.vendorMeta = validationResult.data;

    const data = await vendorRepository.save(vendor);

    return res.status(200).json(data);
});


const paginationSchema = zod.object({
    page: zod.coerce.number().int().positive().default(1),
    limit: zod.coerce.number().int().positive().max(100).default(10),
});

vendorRouter.get("/", async (req, res) => {
    const validationResult = paginationSchema.safeParse(req.query);

    if (!validationResult.success) {
        return res.status(400).json({ error: validationResult.error.issues });
    }

    const { page, limit } = validationResult.data;
    const skip = (page - 1) * limit;

    const vendorRepository = AppDataSource.getRepository("Vendor");

    const [items, total] = await vendorRepository.findAndCount({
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


vendorRouter.get("/:vendorId", async (req, res) => {
    const vendorId = Number(req.params.vendorId);

    if (isNaN(vendorId)) {
        return res.status(400).json({ error: "Invalid vendor ID" });
    }

    const vendorRepository = AppDataSource.getRepository("Vendor");

    const vendor = await vendorRepository.findOne({ where: { id: vendorId } });

    if (!vendor) {
        return res.status(404).json({ error: "Vendor not found" });
    }

    return res.status(200).json(vendor);
});


module.exports = {vendorRouter};

