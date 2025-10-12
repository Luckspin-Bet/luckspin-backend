import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module';

describe('PlayerController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  it('should create and return players for tenant cliente1', async () => {
    const host = 'cliente1.localhost:3000';

    await request(app.getHttpServer())
      .post('/api/v1/players')
      .set('Host', host)
      .send({ username: 'TestPlayer' })
      .expect(201);

    const res = await request(app.getHttpServer())
      .get('/api/v1/players')
      .set('Host', host)
      .expect(200);

    expect(res.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ username: 'TestPlayer' }),
      ]),
    );
  });

  afterAll(async () => {
    await app.close();
  });
});