const { Client } = require("pg");
const dns = require("dns");
const {
  ResponseFormatter,
  SecretResolver,
  ApplicationError,
} = require("./utils"); // Helyi fájlból importálunk

const secretResolver = SecretResolver.instance;
secretResolver.configure({ region: process.env.AWS_REGION || "eu-central-1" });

const dbInitScript = `CREATE TABLE IF NOT EXISTS requests(
  id serial primary key,
  message text,
  target text,
  ip text,
  timestamp TIMESTAMP
);`;

exports.handler = async (event) => {
  console.log("Lambda input: ", event);

  let message, target;
  try {
    const body = event.body
      ? typeof event.body === "string"
        ? JSON.parse(event.body)
        : event.body
      : event;
    message = body.message;
    target = body.target;

    if (!message || !target) {
      return {
        statusCode: 400,
        body: JSON.stringify(
          new ResponseFormatter(
            new ApplicationError("Missing 'message' or 'target' in payload"),
          ).toErrorResponse(),
        ),
      };
    }
  } catch (e) {
    console.error("Payload parse error: ", e);
    return {
      statusCode: 400,
      body: JSON.stringify(
        new ResponseFormatter(
          new ApplicationError("Invalid JSON payload"),
        ).toErrorResponse(),
      ),
    };
  }

  let dbConfig;
  try {
    console.log("Fetching database credentials from Secrets Manager...");
    const secretArn = process.env.SECRET_ARN;
    if (!secretArn)
      throw new ApplicationError(
        "SECRET_ARN environment variable is not configured",
      );

    const secretString = await secretResolver.getSecret(secretArn);
    const secret = JSON.parse(secretString);

    dbConfig = {
      user: secret.username,
      password: secret.password,
      host: secret.host,
      port: parseInt(secret.port),
      database: secret.dbname,
      ssl: { rejectUnauthorized: false },
    };
  } catch (e) {
    console.error("Secrets Manager Error: ", e);
    return {
      statusCode: 500,
      body: JSON.stringify(
        new ResponseFormatter(
          new ApplicationError("Unable to retrieve secure credentials"),
        ).toErrorResponse(),
      ),
    };
  }

  const client = new Client(dbConfig);
  try {
    await client.connect();
    await client.query(dbInitScript);

    let ip = "failed";
    try {
      const ipAddresses = await dns.promises.resolve(target);
      ip = ipAddresses[0];
    } catch (error) {
      console.error(`Failed to resolve DNS for ${target}`);
    }

    await client.query(
      "insert into requests (message, target, ip, timestamp) values ($1, $2, $3, $4)",
      [message, target, ip, new Date()],
    );

    return {
      statusCode: 200,
      body: JSON.stringify(
        new ResponseFormatter({
          message: "Record inserted! Thank you for your report!",
        }).toResponse(),
      ),
    };
  } catch (e) {
    console.error("Database Transaction Error: ", e);
    return {
      statusCode: 500,
      body: JSON.stringify(
        new ResponseFormatter(
          new ApplicationError("Database operation failed"),
        ).toErrorResponse(),
      ),
    };
  } finally {
    await client.end();
  }
};
