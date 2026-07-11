const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
    name: "Vendor",
    tableName: "vendor",

    columns: {
        id: {
            type: Number,
            primary: true,
            generated: "increment",
        },

        name: {
            type: String,
            nullable: false,
        },

        vendorType: {
            name: "vendor_type",
            type: Number,
            nullable: false,
        },

        category: {
            type: String,
            length: 255,
            nullable: false,
        },

        contactDetails: {
            name: "contact_details",
            type: String,
            length: 255,
            nullable: false,
        },

        operatingLocation: {
            name: "operating_location",
            type: String,
            length: 255,
            nullable: false,
        },

        rating: {
            type: Number,
            nullable: false,
        },

        currentStatus: {
            name: "current_status",
            type: Number,
            nullable: false,
        },

        vendorMeta: {
            name: "vendor_meta",
            type: "jsonb",
            nullable: true,
        },

        createdAt: {
            name: "created_at",
            type: "timestamp",
            createDate: true,
        },

        updatedAt: {
            name: "updated_at",
            type: "timestamp",
            updateDate: true,
        },
    },
});