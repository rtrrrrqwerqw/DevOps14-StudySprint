variable "aws_region" {
  description = "Регіон AWS (за замовчуванням Frankfurt)"
  type        = string
  default     = "eu-central-1"
}

variable "instance_type" {
  description = "Тип EC2; тарифікується AWS"
  type        = string
  default     = "t3.micro"
}

variable "ssh_public_key" {
  description = "Публічна частина SSH-ключа, отримана з EC2_SSH_KEY_B64"
  type        = string
  sensitive   = true
}

variable "ssh_cidr" {
  description = "CIDR для SSH-доступу лише із CI runner"
  type        = string
  validation {
    condition     = can(cidrhost(var.ssh_cidr, 0))
    error_message = "Передайте дійсний CIDR, наприклад 203.0.113.10/32"
  }
}
