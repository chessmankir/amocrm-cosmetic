import { Body, Controller, Post } from '@nestjs/common';
import type { TaskResponse, TaskUpdateWebhookRdo } from './RDO/task.rdo';
import { TaskService } from './task.service';

@Controller('amo')
export class TaskController {
    constructor(private readonly taskService: TaskService) {}

    @Post('webhook/task-updated')
    public async taskUpdatedWebhook(@Body() body: TaskUpdateWebhookRdo): Promise<TaskResponse> {
        await this.taskService.handleTaskUpdated(body);

        return {
            success: true,
        };
    }

    @Post('webhook/task-add')
    public async taskAddWebhook(@Body() body: any): Promise<void> {
        console.log(JSON.stringify(body,null,2));
    }
}
