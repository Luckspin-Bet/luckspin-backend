import { Game } from '@app/modules/game/game.schema';
import { PROVIDER } from '@app/providers/enums/providers.enum';
import { LoggerUtil } from '@app/utils/logger.util';
import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Model } from 'mongoose';
import { CreateGameDto } from './dto/create-game.dto';
import { UpdateGameDto } from './dto/update-game.dto';

@Injectable()
export class GameService {
  constructor(
    @Inject(PROVIDER.GAME_MODEL) private readonly gameModel: Model<Game>,
  ) {}

  async create(dto: CreateGameDto) {
    try {
      LoggerUtil.info('Criando jogo no banco de dados', {
        module: 'Game',
        operation: 'create',
        collection: 'games',
        gameName: dto.name,
        gameSlug: dto.slug,
      });

      const result = await this.gameModel.create({
        ...dto,
      });

      LoggerUtil.info('Jogo criado com sucesso', {
        module: 'Game',
        gameName: dto.name,
        gameSlug: dto.slug,
        gameId: result.id.toString(),
      });

      return result;
    } catch (error) {
      LoggerUtil.error(
        'Erro ao criar jogo',
        {
          module: 'Game',
          method: 'create',
          gameName: dto.name,
          gameSlug: dto.slug,
        },
        error as Error,
      );
      throw error;
    }
  }

  async findAll() {
    try {
      LoggerUtil.info('Buscando jogos no banco de dados', {
        module: 'Game',
        operation: 'find',
        collection: 'games',
      });

      const result = await this.gameModel.find().exec();

      LoggerUtil.info('Jogos encontrados com sucesso', {
        module: 'Game',
        resultCount: result.length,
      });

      return result;
    } catch (error) {
      LoggerUtil.error(
        'Erro ao buscar jogos',
        {
          module: 'Game',
          method: 'findAll',
        },
        error as Error,
      );
      throw error;
    }
  }

  async findByToken(token: string) {
    try {
      LoggerUtil.info('Buscando jogo por token no banco de dados', {
        module: 'Game',
        operation: 'find',
        collection: 'games',
      });

      const result = await this.gameModel.find({ access_token: token }).exec();

      LoggerUtil.info('Jogo encontrado por token com sucesso', {
        module: 'Game',
        resultCount: result.length,
      });

      return result;
    } catch (error) {
      LoggerUtil.error(
        'Erro ao buscar jogo por token',
        {
          module: 'Game',
          method: 'findByToken',
        },
        error as Error,
      );
      throw error;
    }
  }

  async findOne(id: string) {
    try {
      LoggerUtil.info('Buscando jogo no banco de dados', {
        module: 'Game',
        operation: 'findOne',
        collection: 'games',
        gameSlug: id,
      });

      const game = await this.gameModel.findOne({ slug: id }).exec();

      if (!game) {
        LoggerUtil.warn('Jogo não encontrado', {
          module: 'Game',
          gameSlug: id,
        });
        throw new BadRequestException('Game not found');
      }

      LoggerUtil.info('Jogo encontrado com sucesso', {
        module: 'Game',
        gameSlug: id,
        gameId: game.id.toString(),
        gameName: game.name,
      });

      return game;
    } catch (error) {
      LoggerUtil.error(
        'Erro ao buscar jogo',
        {
          module: 'Game',
          method: 'findOne',
          gameSlug: id,
        },
        error as Error,
      );
      throw error;
    }
  }

  async update(id: string, dto: UpdateGameDto) {
    try {
      LoggerUtil.info('Atualizando jogo no banco de dados', {
        module: 'Game',
        operation: 'findByIdAndUpdate',
        collection: 'games',
        gameId: id,
      });

      const updated = await this.gameModel
        .findByIdAndUpdate(id, dto, { new: true })
        .exec();

      if (!updated) {
        LoggerUtil.warn('Jogo não encontrado para atualização', {
          module: 'Game',
          gameId: id,
        });
        throw new NotFoundException('Game not found');
      }

      LoggerUtil.info('Jogo atualizado com sucesso', {
        module: 'Game',
        gameId: id,
        gameName: updated.name,
      });

      return updated;
    } catch (error) {
      LoggerUtil.error(
        'Erro ao atualizar jogo',
        {
          module: 'Game',
          method: 'update',
          gameId: id,
        },
        error as Error,
      );
      throw error;
    }
  }

  async remove(id: string) {
    try {
      LoggerUtil.info('Excluindo jogo do banco de dados', {
        module: 'Game',
        operation: 'findByIdAndDelete',
        collection: 'games',
        gameId: id,
      });

      const deleted = await this.gameModel.findByIdAndDelete(id).exec();

      if (!deleted) {
        LoggerUtil.warn('Jogo não encontrado para exclusão', {
          module: 'Game',
          gameId: id,
        });
        throw new NotFoundException('Game not found');
      }

      LoggerUtil.info('Jogo excluído com sucesso', {
        module: 'Game',
        gameId: id,
        gameName: deleted.name,
      });

      return { deleted: true };
    } catch (error) {
      LoggerUtil.error(
        'Erro ao excluir jogo',
        {
          module: 'Game',
          method: 'remove',
          gameId: id,
        },
        error as Error,
      );
      throw error;
    }
  }
}
