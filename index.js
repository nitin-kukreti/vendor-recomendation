require("dotenv").config();

const express = require("express");
const app = express();

// setup database connection
const { AppDataSource, runMigrations } = require("./database");



async function runMigration() {
    await runMigrations(AppDataSource);
    process.exit(0);
} 


async function runServer(){
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    const { vendorRouter } = require("./vendor");
    app.use("/vendor", vendorRouter);

    const { contractRouter } = require("./contracts");
    app.use("/contract", contractRouter);

    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

async function run(){
    await AppDataSource.initialize();

    const args = process.argv.slice(2);
    const mode = args[0];
    
    if(mode == "--mode=server"){
        runServer();
    }
    
    if(mode == "--mode=migration"){
        runMigration();
    }
}

run();






