output "api_endpoint" {
  description = "The public endpoint for the API Gateway"
  value       = "${aws_apigatewayv2_api.api.api_endpoint}/report"
}