# StudySprint — практичне заняття №14

Навчальний планувальник Олександра Прозорова: список завдань, відмітки виконання, локальне збереження, Pomodoro (25/5 хвилин), прогрес та порада дня. Сервер Node.js без сторонніх бібліотек.

## Локальний запуск

З цієї папки:
```bash
npm ci
npm run check
npm test
npm start
```
Відкрити http://localhost:8080. Змінні: PORT (8080), NODE_ENV (production для Docker).
API: GET /api/health, GET /api/tip.

## Docker

```bash
docker build -t studysprint:local .
docker run --rm -p 8080:8080 studysprint:local
```

## CI/CD

Workflow у корені репозиторію запускає перевірку синтаксису, шість тестів, збірку Docker та HTTP healthcheck при push у main. Публікація Docker Hub та розгортання на EC2 виконуються лише після успішного CI та явного ввімкнення змінної ENABLE_DEPLOY=true.

Для деплою налаштуйте GitHub Settings → Secrets and variables → Actions:
- DOCKER_USERNAME: логін Docker Hub (створіть публічний репозиторій studysprint).
- DOCKER_TOKEN: токен Docker Hub із правом запису.
- AWS_ACCESS_KEY_ID та AWS_SECRET_ACCESS_KEY: ключі IAM з потрібними правами на EC2, S3, SSM; не використовуйте root.
- EC2_SSH_KEY_B64: приватний SSH-ключ без пароля, закодований Base64; зберігайте лише в Secrets.
- Змінні: AWS_REGION (типово eu-central-1), TF_STATE_BUCKET (унікальне ім’я S3 bucket), ENABLE_DEPLOY (true лише після налаштування і згоди на витрати).

Terraform створює EC2, ключ, security group та використовує приватний S3 backend із блокуванням. SSH відкривається лише для IP поточного runner; HTTP доступний на 8080. Скрипт завантажує публічний Docker-образ і перевіряє API. Після налаштування запустіть workflow вручну або зробіть push у main.

AWS може тарифікувати EC2, EBS, IPv4 та S3. Після перевірки знищіть ресурси командою terraform destroy у папці infra з тими самими параметрами backend, AWS credentials та TF_VAR_ssh_public_key / TF_VAR_ssh_cidr. Окремо видаліть непотрібні версії файлів та bucket S3, якщо він більше не потрібен.

Хмарний деплой не вважається виконаним, поки workflow та перевірка HTTP на EC2 не завершаться успішно.
