import { Injectable } from '@nestjs/common';

@Injectable()
export class TodoService {
  getAllTodos(): string {
    return 'get all todos';
  }
}
