import { Public } from '@app/decorators/public-route.decorator';
import { JwtAuthGuard } from '@app/modules/auth/guards/jwt-auth.guard';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiHeader,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateGameDto } from './dto/create-game.dto';
import { UpdateGameDto } from './dto/update-game.dto';
import { GameService } from './game.service';

@ApiTags('Games')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('games')
@ApiHeader({
  name: 'x-tenant-id',
  description: 'Tenant ID para multi-tenancy',
  required: true,
})
export class GameController {
  constructor(private readonly gameService: GameService) {}

  @Post()
  @ApiOperation({ summary: 'Cria um novo jogo' })
  @ApiBody({ type: CreateGameDto })
  @ApiResponse({ status: 201, description: 'Jogo criado com sucesso.' })
  async create(@Body() body: CreateGameDto) {
    try {
      return await this.gameService.create(body);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Lista todos os jogos' })
  @ApiResponse({ status: 200, description: 'Lista de jogos.' })
  @Public()
  async findAll() {
    return this.gameService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Find game by id' })
  @ApiParam({ name: 'id', type: String })
  @ApiResponse({ status: 200, description: 'Jogo encontrado.' })
  @ApiResponse({ status: 404, description: 'Jogo não encontrado.' })
  async findOne(@Param('id') id: string) {
    try {
      return await this.gameService.findOne(id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.NOT_FOUND);
    }
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update game' })
  @ApiParam({ name: 'id', type: String })
  @ApiBody({ type: UpdateGameDto })
  @ApiResponse({ status: 200, description: 'Game updated' })
  async update(@Param('id') id: string, @Body() body: UpdateGameDto) {
    try {
      return await this.gameService.update(id, body);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove a game' })
  @ApiParam({ name: 'id', type: String })
  @ApiResponse({ status: 200, description: 'Game removed' })
  async remove(@Param('id') id: string) {
    try {
      return await this.gameService.remove(id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
