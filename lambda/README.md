# Terraform blueprint
This project provisions a secure, automated, and highly available AWS infrastructure to receive, resolve, and store reports of malicious websites. It utilizes an API Gateway, a VPC-bound AWS Lambda function, and a private PostgreSQL RDS instance.

## 🏗 Architecture & Design

The infrastructure is designed with security and network isolation as core principles.

![archi.png](archi.png)

### Design Highlights:
- **Strict Network Segmentation:** The Lambda function operates in an isolated "App Tier" subnet, while the RDS instance resides in a separate "Data Tier" subnet.
- **No Internet Access:** The VPC intentionally lacks Internet Gateways (IGW) and NAT Gateways. This greatly improves security and reduces costs. The Lambda function resolves public DNS queries using the default internal AWS VPC Route 53 Resolver, which does not require an active NAT.
- **Zero Hardcoded Secrets:** Credentials are dynamically fetched from **AWS Secrets Manager** via a private VPC Endpoint, ensuring credentials never traverse the public internet.

## 🛠 Prerequisites

Ensure you have the following installed:
- [Terraform](https://developer.hashicorp.com/terraform/downloads) (v1.0+)
- [Node.js](https://nodejs.org/) (v18+) and `npm` (Yarn is NOT required)
- [AWS CLI](https://aws.amazon.com/cli/) (Configured for `eu-central-1`)

## 🚀 Deployment Instructions

### Step 1: Build the Lambda Package
The Lambda deployment package must be compiled before running Terraform. This script installs dependencies via `npm` and packages the code.

1. Navigate to the lambda directory:
   ```bash
   cd ./lambda
   ```
2. Run the build script:
   ```bash
   bash deploy.sh
   ```

### Step 2: Provision Infrastructure

1. Navigate to the root directory (where `main.tf` is located):
   ```bash
   cd ..
   ```
2. Initialize and apply Terraform:
   ```bash
   terraform init
   terraform apply
   ```
3. Once completed, take note of the output URL:
   ```text
   Outputs:
   api_endpoint = "https://<api-id>.execute-api.eu-central-1.amazonaws.com/report"
   ```

## 🧪 Testing the Service

**Example Request:**
```bash
curl -X POST https://<api-id>.execute-api.eu-central-1.amazonaws.com/report \
     -H "Content-Type: application/json" \
     -d '{
           "message": "This site looks highly suspicious and asked for my banking details.",
           "target": "google.com"
         }'
```

**Example Success Response:**
```json
{
  "status": "ok",
  "data": {
    "status": "success",
    "message": "Record inserted! Thank you for your report!"
  }
}
```

## 🔮 Future Improvements
If this service were to move to a true production environment, I would suggest the following enhancements:
1. **AWS WAF:** Attach a Web Application Firewall to the API Gateway to prevent DDoS attacks and rate-limit abusive IP addresses.
2. **CI/CD Pipeline:** Implement a GitHub Actions or GitLab CI pipeline to run `terraform plan/apply` automatically upon pull requests.
3. **Database Proxy:** If traffic scales rapidly, utilizing AWS RDS Proxy would prevent connection-exhaustion issues between Lambda and PostgreSQL.

## 🧹 Cleanup
To prevent ongoing AWS charges:
```bash
terraform destroy
```
