import fs from "fs";
import express from "express";
import cors from "cors";

console.log("LIMIT", process.env.LIMIT);

const fileContent = fs.readFileSync("genes_human.json", "utf8");
const fullData = JSON.parse(fileContent);
const data =
  typeof process.env.LIMIT === "string"
    ? fullData.slice(0, parseInt(process.env.LIMIT, 10))
    : fullData;

const app = express();

app.use(
  cors({
    origin: "*",
  }),
);

app.get("/genes", (req, res) => {
  const { page = "0", limit = "50", fields = "" } = req.query;

  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);
  const start = pageNum * limitNum;
  const end = start + limitNum;
  const fieldsArr = (fields as string).split(",");

  res.json({
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: data.length,
    },
    data: data.slice(start, end).map((gene: Record<string, any>) => {
      const result: any = { Ensembl: gene.Ensembl };
      Object.keys(gene)
        .filter((k) => fieldsArr.includes(k))
        .forEach((k) => {
          result[k] = gene[k];
        });
      return result;
    }),
  });
});

app.get("/gene", (req, res) => {
  const { id } = req.query;
  if (typeof id !== "string") {
    res.status(400).json({
      message: "query param 'id' is required and must be EnsemblId",
    });
    return;
  }

  const ret = data.find((g: any) => g.Ensembl === id);
  if (!ret) {
    return res.status(400).json({
      message: `id ${id} not found`,
    });
  }

  return res.json(ret);
});

app.listen(3000, () => {
  console.log("API running on http://localhost:3000");
});
