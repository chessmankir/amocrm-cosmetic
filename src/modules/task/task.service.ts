import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AmoService } from '../amo/amo.service';
import { TaskAmo, TaskFilterRDO, TaskUpdateWebhookRdo } from './RDO/task.rdo';

@Injectable()
export class TaskService {
    private readonly checkBudgetTaskText = 'Проверить бюджет';

    constructor(
        private readonly amoService: AmoService,
        private readonly configService: ConfigService
    ) {}

    public async createCheckBudgetTaskIfNotExists(leadId: number, responsibleUserId: number): Promise<void> {
        const exists = await this.checkBudgetTaskExists(leadId);

        if (exists) {
            return;
        }

        await this.createCheckBudgetTask(leadId, responsibleUserId);
    }

    private async checkBudgetTaskExists(leadId: number): Promise<boolean> {
        const response = await this.amoService.request<TaskFilterRDO>(
            `/api/v4/tasks?filter[entity_id]=${leadId}&filter[entity_type]=leads`
        );

        const tasks = response?._embedded?.tasks ?? [];

        return tasks.some(
            (task) =>
                task.text === this.checkBudgetTaskText && task.entity_id === leadId && task.entity_type === 'leads' && !task.is_completed
        );
    }

    private async createCheckBudgetTask(leadId: number, responsibleUserId: number): Promise<void> {
        const completeTill = Math.floor(Date.now() / 1000) + 24 * 60 * 60;

        const taskTypeId = this.configService.getOrThrow<number>('AMO_CHECK_TASK_TYPE_ID');

        await this.amoService.request('/api/v4/tasks', {
            method: 'POST',
            body: JSON.stringify([
                {
                    text: this.checkBudgetTaskText,
                    entity_id: leadId,
                    entity_type: 'leads',
                    complete_till: completeTill,
                    responsible_user_id: responsibleUserId,
                    task_type_id: taskTypeId,
                },
            ]),
        });
    }

    public async handleTaskUpdated(body: TaskUpdateWebhookRdo): Promise<void> {
        console.log(JSON.stringify(body, null, 2));
        const taskId = Number(body.task?.update?.[0]?.id);

        if (!taskId) {
            return;
        }

        const task = await this.getTaskById(taskId);

        if (task.text !== this.checkBudgetTaskText) {
            return;
        }

        if (!task.is_completed) {
            return;
        }

        if (task.entity_type !== 'leads') {
            return;
        }

        await this.createLeadNote(task.entity_id, 'Бюджет проверен, ошибок нет');
    }

    private async getTaskById(taskId: number): Promise<TaskAmo> {
        const task = await this.amoService.request<TaskAmo>(`/api/v4/tasks/${taskId}`);

        if (!task) {
            throw new Error('Task not found');
        }

        return task;
    }

    private async createLeadNote(leadId: number, text: string): Promise<void> {
        await this.amoService.request(`/api/v4/leads/${leadId}/notes`, {
            method: 'POST',
            body: JSON.stringify([
                {
                    note_type: 'common',
                    params: {
                        text,
                    },
                },
            ]),
        });
    }
}
