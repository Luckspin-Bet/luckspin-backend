import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class AxiosHttpClient {
  constructor(private readonly configService: ConfigService) {}

  private axiosInstances: Map<string, AxiosInstance> = new Map();

  getAxiosInstance = (
    baseURL: string,
    secretToken: string,
    timeout: number = 10000,
  ): AxiosInstance => {
    const key = `${baseURL}`;
    if (this.axiosInstances.has(key)) {
      return this.axiosInstances.get(key)!;
    }
    const instance = axios.create({
      baseURL,
      timeout,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${secretToken}`,
      },
    });
    this.axiosInstances.set(key, instance);
    return instance;
  };

  public async registerWin(
    operatorUrl: string,
    operatorToken: string,
    payload: Record<string, any>,
  ): Promise<any> {
    const axiosInstance = this.getAxiosInstance(operatorUrl, operatorToken);
    const response = await axiosInstance.post('/wins', payload);
    return response.data;
  }

  public async auth(
    operatorUrl: string,
    operatorToken: string,
    payload: Record<string, any>,
  ): Promise<any> {
    const axiosInstance = this.getAxiosInstance(operatorUrl, operatorToken);
    const response = await axiosInstance.post('/auth', payload);
    return response.data;
  }

  public async refund(
    operatorUrl: string,
    operatorToken: string,
    payload: Record<string, any>,
  ): Promise<any> {
    const axiosInstance = this.getAxiosInstance(operatorUrl, operatorToken);
    const response = await axiosInstance.post('/refund', payload);
    return response.data;
  }

  public async bet(
    operatorUrl: string,
    operatorToken: string,
    payload: Record<string, any>,
  ): Promise<any> {
    const axiosInstance = this.getAxiosInstance(operatorUrl, operatorToken);
    const response = await axiosInstance.post('/bet', payload);
    return response.data;
  }

  public async wallet(
    operatorUrl: string,
    operatorToken: string,
    payload: Record<string, any>,
  ): Promise<any> {
    const axiosInstance = this.getAxiosInstance(operatorUrl, operatorToken);
    const response = await axiosInstance.post('/wallet', payload);
    return response;
  }
}
