import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AmoService {
    constructor(private readonly configService: ConfigService) {}

    public async request<T>(path: string, options: RequestInit = {}): Promise<T | null> {
        const domain = this.configService.getOrThrow<string>('AMO_DOMAIN');
        const accessToken = this.configService.getOrThrow<string>('AMO_ACCESS_TOKEN');

        const response = await fetch(`${domain}${path}`, {
            ...options,
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
                ...options.headers,
            },
        });

        const text = await response.text();

        const data = text ? JSON.parse(text) : null;
        console.log(`${domain}${path}`);
        console.log(JSON.stringify(data, null, 2));
        if (!response.ok) {
            console.log(data);

            throw new Error(`amoCRM request error: ${response.status}`);
        }

        return data as T;
    }
}
