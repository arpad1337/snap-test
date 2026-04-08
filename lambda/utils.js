const AWS = require("aws-sdk");

class ResponseFormatter {
  constructor(data) {
    this.data = data;
  }
  toResponse() {
    return { status: "ok", data: { status: "success", ...this.data } };
  }
  toErrorResponse() {
    return { status: "error", error: this.data.message || "Unknown error" };
  }
}

class ApplicationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ApplicationError";
  }
}

class SecretResolver {
  static get instance() {
    if (!this._instance) {
      this._instance = new SecretResolver();
    }
    return this._instance;
  }
  configure(config) {
    this.secretsManager = new AWS.SecretsManager(config);
  }
  async getSecret(secretArn) {
    try {
      const data = await this.secretsManager
        .getSecretValue({ SecretId: secretArn })
        .promise();
      return data.SecretString;
    } catch (err) {
      console.error("Error fetching secret:", err);
      throw err;
    }
  }
}

module.exports = {
  ResponseFormatter,
  SecretResolver,
  ApplicationError,
};
