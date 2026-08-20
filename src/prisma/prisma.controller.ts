import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  InternalServerErrorException,
  NotFoundException,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Controller('prisma')
export class PrismaController {
  constructor(private readonly prismaService: PrismaService) {

  }


  @Get()
  async getAllTodos() {
    try {
      const allTodoLst = await this.prismaService.todo.findMany();
      return allTodoLst;
    } catch (error) {
      throw new InternalServerErrorException('Unable to retrieve todos');
    }
  }


  @Get(':id')
  async getSpecificTodo(@Param('id') id: string) {
    try {
      const todo = await this.prismaService.todo.findUnique({
        where: {
          id: id,
        },
      });

      if (!todo) {
        throw new NotFoundException(`Todo with id ${id} not found`);
      }

      return todo;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new InternalServerErrorException('Unable to retrieve the todo');
    }
  }


  @Post()
  async createTodo(@Body() body: any) {
    try {
      if (!body?.title) {
        throw new BadRequestException('Todo title is required');
      }

      const newTodo = await this.prismaService.todo.create({
        data: body,
      });

      return newTodo;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new InternalServerErrorException('Unable to create the todo');
    }
  }


  @Patch(':id')
  async updateTodo(@Param('id') id: string, @Body() body: any) {
    try {
      if (!body?.title) {
        throw new BadRequestException('Todo title is required');
      }

      const updateTodo = await this.prismaService.todo.update({
        where: {
          id: id,
        },
        data: {
          title: body?.title,
        },
      });

      return updateTodo;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Todo with id ${id} not found`);
      }

      throw new InternalServerErrorException('Unable to update the todo');
    }
  }

  @Delete(':id')
  async deleteTodo(@Param('id') id: string) {
    try {
      const deletedTodo = await this.prismaService.todo.delete({
        where: {
          id: id,
        },
      });

      return deletedTodo;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Todo with id ${id} not found`);
      }

      throw new InternalServerErrorException('Unable to delete the todo');
    }

  }
}

