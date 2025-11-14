import { Redis } from "@upstash/redis"
import type { 
  FastifyRequest, 
  FastifyReply, 
  FastifyInstance, 
  FastifyPluginOptions 
} from 'fastify';

import { genSchema } from '@utils/schema-generator.js';

type CreateUserBodyType = {
  id: number;
  name: string;
  friend?: string[];
  pet?: {
    petName: string;
    petAge?: number;
  }[];
};

const createUserBodyschema = genSchema({
      'id': Number,
      'name': String,
      'friend?': [String],  // 可選字段用 'xxx?' 表示
      'pet?': [{
        'petName': String,
        'petAge?': Number
      }]
    })

// const testSchema = {
//   schema: Schema.body({
//     'id': Number,
//     'name': String,
//     'email?': [String],  // 可選字段用 'xxx?' 表示
//     'pet?': [{
//       'petName': String,
//       'petAge?': Number,
//       'petLiek': {
//         'toEat': [String],
//         'toDo?': String,
//         'toPlay?': {
//             'isLikeBall': Boolean,
//             'isLikeBox?': Boolean,
//         }
//       }
//     }]
//   })
// }

export async function schemaTest(
  fastify: FastifyInstance,
  options: FastifyPluginOptions
) {

  fastify.get('/123', async (request: FastifyRequest, reply: FastifyReply) => {

    return { message: 'schemaTest' };
  });

  fastify.post<{ Body: CreateUserBodyType }>('/createUser', createUserBodyschema, async (request, reply) => {
    const { id, name } = request.body;
    
console.log(JSON.stringify(createUserBodyschema))
    return { 
      success: true,
      data: { id, name },
      errCode: "",
      errMsg: ""
    };
  });  
}