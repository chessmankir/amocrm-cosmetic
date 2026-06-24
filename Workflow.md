# Workflow

## Конфигурация приложения

| Переменная             | Тип    | Описание                                                                                                            |
| ---------------------- | ------ | ------------------------------------------------------------------------------------------------------------------- |
| AMO_DOMAIN             | string | Домен аккаунта amoCRM, используемый для выполнения запросов к API. Пример: `https://chessmankir.amocrm.ru`          |
| AMO_ACCESS_TOKEN       | string | Access Token, используемый для авторизации запросов к API amoCRM.                                                   |
| AMO_CHECK_TASK_TYPE_ID | number | Идентификатор типа задачи «Проверить» в amoCRM.  |

## Пример файла .env

```env
AMO_DOMAIN=https://chessmankir.amocrm.ru
AMO_ACCESS_TOKEN=your_access_token
AMO_CHECK_TASK_TYPE_ID=1231
```
