const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
    name: "Contract",
    tableName: "contract",

    columns: {
        id: {
            type: Number,
            primary: true,
            generated: "increment",
        },

        title: {
            type: String,
            length: 255,
            nullable: false,
        },

        category: {
            type: String,
            length: 255,
            nullable: false,
        },

        location: {
            type: String,
            length: 255,
            nullable: false,
        },

        estimatedValue: {
            name: "estimated_value",
            type: Number,
            nullable: false,
        },

        priority: {
            type: Number,
            nullable: false,
        },

        expectedStartDate: {
            name: "expected_start_date",
            type: "timestamp",
            nullable: false,
        },

        status: {
            type: Number,
            nullable: false,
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