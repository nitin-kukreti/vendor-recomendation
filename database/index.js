// using typeorm connect to postgresql server
const { DataSource } = require("typeorm");

const fs = require("fs");
const path = require("path");

const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    entities: [__dirname + "/**/*.entity.js"],
    synchronize: true,
});

AppDataSource.initialize()
    .then(() => {
        console.log("Data Source has been initialized!");
    })
    .catch((err) => {
        console.error("Error during Data Source initialization", err);
    });


const runMigrations = async (dataSource) => {
    // create schema_migration table if not exists
    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS schema_migration (version INT PRIMARY KEY, dirty BOOLEAN DEFAULT FALSE)`);
    // this table will contain only one entry for version and dirty    
    const data = await queryRunner.query(`SELECT * FROM schema_migration`);
    let lastMigrationNumber = -1;
    let isDirty = false;
    if(data.length>0){
        lastMigrationNumber = data[0].version;
        isDirty = data[0].dirty;
    }
    
    
    if(isDirty){
        throw new Error(`Migration is dirty ${lastMigrationNumber}`);
    }
    
    const dir = path.join(__dirname , "migration");
    const files = fs.readdirSync(dir);
    const migrations = files.filter((file) => file.endsWith(".up.sql"));
    migrations.sort((a, b) => {
        const aNumber = parseInt(a.split(".")[0]);
        const bNumber = parseInt(b.split(".")[0]);
        return aNumber - bNumber;
    });

    const migrationSet = new Set();

    for (const migration of migrations) {
        const migrationNumber = parseInt(migration.split(".")[0]);
        // to avoid user to  use same migration number for multiple migration files
        if(migrationSet.has(migrationNumber)){
            throw new Error(`Duplicate migration number ${migrationNumber}`);
        }
        migrationSet.add(migrationNumber);
        if (migrationNumber > lastMigrationNumber) {
            const migrationPath = path.join(dir, migration);
            const migrationSql = fs.readFileSync(migrationPath, "utf8");
            try{
                await queryRunner.query(migrationSql);
            }
            catch(err){
                if(lastMigrationNumber == -1) {
                    await queryRunner.query(`INSERT INTO schema_migration (version, dirty) VALUES (${migrationNumber}, true)`);
                }else{
                    await queryRunner.query(`UPDATE schema_migration SET dirty = true, version=${migrationNumber} WHERE version = ${lastMigrationNumber}`);
                }
                // log error so can be debug if migration get fail in prod
                console.error(`Migration failed ${migrationNumber} ${migrationPath}`);
                console.error(err);
                throw err;
            }
            if (lastMigrationNumber == -1) {
                await queryRunner.query(`INSERT INTO schema_migration (version, dirty) VALUES (${migrationNumber}, false)`);
            }else{
                await queryRunner.query(`UPDATE schema_migration SET version = ${migrationNumber} WHERE version = ${lastMigrationNumber}`);
            }
            lastMigrationNumber = migrationNumber;
        }
    }   
    console.log("All migrations applied successfully");
};


module.exports = { AppDataSource, runMigrations };

