import type { FastifyRequest, FastifyReply, FastifyInstance, FastifyPluginOptions } from 'fastify';


// 定義請求介面
interface UserRequest {
  name: string;
  email: string;
}

// 這是一個 Fastify 插件函數
export async function userRoutes(
  fastify: FastifyInstance,
  options: FastifyPluginOptions
) {
  // 註冊 /api/users/register 路由
  fastify.post('/register', async (request: FastifyRequest, reply: FastifyReply) => {
    const { name, email, password } = request.body as {
      name: string;
      email: string;
      password: string;
    };
    
    // 這裡處理註冊邏輯
    return {
      message: 'User registered successfully',
      user: {
        name,
        email,
        id: Math.random().toString(36).substr(2, 9)
      }
    };
  });
  
  // POST 請求 - 創建用戶
  fastify.post('/api/users', async (request: FastifyRequest<{ Body: UserRequest }>, reply: FastifyReply) => {
    const { name, email } = request.body;
    
    // 模擬創建用戶
    const newUser = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      email,
      createdAt: new Date().toISOString(),
      verified: false
    };
    
    reply.code(201);
    return {
      message: 'User created successfully',
      user: newUser
    };
  });

  fastify.get('/all', async (request: FastifyRequest, reply: FastifyReply) => {
    const users = [
      { id: 1, name: 'Alice', email: 'alice@example.com' },
      { id: 2, name: 'Bob', email: 'bob@example.com' },
      { id: 3, name: 'Charlie', email: 'charlie@example.com' }
    ];
    
    return {
      count: users.length,
      users: users
    };
  });

  // 其他用戶相關路由
  fastify.get('/me', async (request: FastifyRequest, reply: FastifyReply) => {
    return { message: 'Get current user' };
  });

  fastify.get('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const { id } = request.params;
    
    return {
      userId: id,
      name: `User ${id}`,
      profile: `https://example.com/user/${id}`,
      found: true
    };
  });
}