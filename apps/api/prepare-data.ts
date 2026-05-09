import fs from 'fs'
import csv from 'csv-parser'
import { tissues } from '@package/data';

const results: Array<any> = [];

const numberFields = ["Chromosome", "Seq region start", "Seq region end"];

const source_path = "genes_human.csv";
const dest_path = "genes_human.json";

fs.createReadStream(source_path)
  .pipe(
    csv({
      separator: ";",
      mapValues: ({ header, index, value }) => {
        if (numberFields.includes(header)) {
          return +value;
        }
        return value;
      },
    }),
  )
  .on("data", (data) => results.push(data))
  .on("end", () => {
    for (const entry of results) {
      for (const t of tissues) {
        entry[t] = +(Math.random() * 15.0).toFixed(3);
      }
    }

    fs.writeFileSync(dest_path, JSON.stringify(results));
    console.log("DONE ! -> ", dest_path);
  });
