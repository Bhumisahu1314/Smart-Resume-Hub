require("dotenv").config();
const mongoose = require("mongoose");

const LOCAL_URI = "mongodb://127.0.0.1:27017/Smart_Resume_hub";
const ATLAS_URI = process.env.MONGO_URI;

async function migrateData() {
    let localDB;
    let atlasDB;

    try {
        console.log("Connecting to databases...");

        localDB = await mongoose.createConnection(LOCAL_URI).asPromise();
        atlasDB = await mongoose.createConnection(ATLAS_URI).asPromise();

        console.log("Both databases connected!");

        const collections = ["users", "resumes"];

        for (const name of collections) {
            const localData = await localDB.collection(name).find({}).toArray();

            const atlasCount = await atlasDB.collection(name).countDocuments();

            if (atlasCount > 0) {
                console.log(`${name} already contains data. Skipping.`);
                continue;
            }

            if (localData.length > 0) {
                await atlasDB.collection(name).insertMany(localData);
                console.log(`${name}: ${localData.length} records migrated!`);
            } else {
                console.log(`${name}: No local data found.`);
            }
        }

        console.log("Migration completed!");

    } catch (error) {
        console.log("Migration failed:", error.message);

    } finally {
        if (localDB) await localDB.close();
        if (atlasDB) await atlasDB.close();
    }
}

migrateData();