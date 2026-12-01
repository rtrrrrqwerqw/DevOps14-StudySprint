output "public_ip" {
  description = "Публічна IP-адреса EC2"
  value       = aws_instance.app.public_ip
}
output "app_url" {
  description = "URL вебзастосунку після деплою"
  value       = "http://${aws_instance.app.public_ip}:8080"
}
output "instance_id" {
  description = "ID створеної EC2"
  value       = aws_instance.app.id
}
