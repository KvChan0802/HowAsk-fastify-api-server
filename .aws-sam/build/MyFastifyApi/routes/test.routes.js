import { Redis } from "@upstash/redis";
const getRedis = () => {
    const UPSTASH_REDIS_REST_URL = process.env.UPSTASH_REDIS_REST_URL;
    const UPSTASH_REDIS_REST_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
    if (!UPSTASH_REDIS_REST_URL || !UPSTASH_REDIS_REST_TOKEN) {
        throw new Error('Redis environment variables are not set');
    }
    return new Redis({
        url: UPSTASH_REDIS_REST_URL,
        token: UPSTASH_REDIS_REST_TOKEN,
    });
};
// 抽獎
function lotterySimulation() {
    // 定义奖品组合
    const prizeCombinations = {
        'A': [1, 2],
        'B': [3, 4],
        'C': [5, 6]
    };
    const testCount = 100; // 模擬次數
    const min = 6; // 最少抽到X次
    // 记录结果：key为抽奖次数，value为该次数下中奖的次数
    const results = {};
    // 模拟100次抽奖
    for (let i = 0; i < testCount; i++) {
        let count = 0;
        const drawnNumbers = [];
        let hasPrize = false;
        while (!hasPrize) {
            count++;
            const randomNum = Math.floor(Math.random() * 10) + 1;
            drawnNumbers.push(randomNum);
            // 修正：针对每个奖品组合单独检查
            for (const combo of Object.values(prizeCombinations)) {
                let prizeWon = true;
                // 检查是否抽中了该奖品需要的所有号码
                for (const requiredNumber of combo) {
                    if (!drawnNumbers.includes(requiredNumber)) {
                        prizeWon = false;
                        break;
                    }
                }
                if (prizeWon) {
                    hasPrize = true;
                    break;
                }
            }
        }
        // 记录结果
        if (!results[count]) {
            results[count] = 0;
        }
        results[count]++;
    }
    // 输出统计结果
    console.log('\n记录:');
    const sortedCounts = Object.keys(results).map(Number).sort((a, b) => a - b);
    let amount = 0;
    for (const count of sortedCounts) {
        if (results[count] > 0 && count <= min) {
            console.log(`抽到第${count}次就有奖: ${results[count]}次`);
            amount += results[count];
        }
    }
    console.log(`機率: ${amount / testCount}`);
}
// test redis api
const callRedisSetAPI = async (key, value, second) => {
    try {
        const redis = getRedis();
        const res = await redis.set(key, value, { ex: second ? second : 5 * 60 });
        if (res === 'OK') {
            return { success: true, data: res };
        }
        else {
            return { success: false, msg: String(res) };
        }
    }
    catch (err) {
        return { success: false, msg: String(err) };
    }
};
const callRedisGetAPI = async (key) => {
    try {
        const redis = getRedis();
        let res = await redis.get(key);
        if (res !== null) {
            return { success: true, data: res };
        }
        else {
            return { success: false, msg: String(res) };
        }
    }
    catch (err) {
        return { success: false, msg: String(err) };
    }
};
export async function testRoutes(fastify, options) {
    fastify.get('/cal', async (request, reply) => {
        console.log(process.env.DIRECT_URL);
        console.log(process.env.UPSTASH_REDIS_REST_URL);
        lotterySimulation();
        return { message: '抽獎' };
    });
    fastify.get('/redisSet', async (request, reply) => {
        const result = await callRedisSetAPI('key01', 'value01', 10);
        return result;
    });
    fastify.get('/redisGet', async (request, reply) => {
        const result = await callRedisGetAPI('key01');
        return result;
    });
}
