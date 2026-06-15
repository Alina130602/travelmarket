import { BadRequestException, Injectable } from '@nestjs/common';

import { existsSync, mkdirSync } from 'fs';
import { extname, join } from 'path';

import { v4 as uuid } from 'uuid';

@Injectable()
export class FileService {
  private readonly uploadPath = join(process.cwd(), 'uploads');

  constructor() {
    if (!existsSync(this.uploadPath)) {
      mkdirSync(this.uploadPath, {
        recursive: true,
      });
    }
  }

  saveFile(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('File not found');
    }

    const fileExtName = extname(file.originalname);

    const fileName = `${uuid()}${fileExtName}`;

    return { fileName };
  }
}
