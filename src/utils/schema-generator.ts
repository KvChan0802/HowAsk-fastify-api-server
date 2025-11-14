// utils/schema-generator.ts

// 遞歸處理嵌套結構
function processValue(value: any): any {
  // 基本類型構造函數
  if (value === String) {
    return { type: 'string' };
  } else if (value === Number) {
    return { type: 'number' };
  } else if (value === Boolean) {
    return { type: 'boolean' };
  } else if (value === Object) {
    // 處理 Object 類型，允許任意對象結構
    return { type: 'object', additionalProperties: true };
  }
  // 數組類型
  else if (Array.isArray(value)) {
    if (value.length === 0) {
      return { type: 'array', items: { type: 'string' } };
    }
    // 數組的第一個元素定義了數組項的類型
    const itemType = value[0];
    return {
      type: 'array',
      items: processValue(itemType)
    };
  }
  // 嵌套對象
  else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    const properties: Record<string, any> = {};
    const required: string[] = [];
    
    for (const [key, val] of Object.entries(value)) {
      const cleanKey = key.replace('?', '');
      properties[cleanKey] = processValue(val);
      // 如果 key 沒有 ?，則為必填
      if (!key.includes('?')) {
        required.push(cleanKey);
      }
    }
    
    return {
      type: 'object',
      properties,
      ...(required.length > 0 && { required })
    };
  }
  // 默認
  else {
    return { type: 'string' };
  }
}

export function generateSchemaFromType<T extends Record<string, any>>(
  typeDefinition: T,
  options?: {
    strict?: boolean;
  }
) {
  // 自動從 key 中檢測 ? 來判斷必填字段
  const required: string[] = [];
  const properties: Record<string, any> = {};
  
  for (const [key, value] of Object.entries(typeDefinition)) {
    const cleanKey = key.replace('?', '');
    properties[cleanKey] = processValue(value);
    // 如果 key 沒有 ?，則為必填
    if (!key.includes('?')) {
      required.push(cleanKey);
    }
  }
  
  return {
    type: 'object',
    ...(required.length > 0 && { required }),
    properties,
    additionalProperties: options?.strict === false
  };
}

// 快捷函數
// export const Schema = {
//   body: <T extends Record<string, any>>(typeDefinition: T, options?: { strict?: boolean }) => ({
//     body: generateSchemaFromType(typeDefinition, options)
//   }),
  
//   params: <T extends Record<string, any>>(typeDefinition: T, options?: { strict?: boolean }) => ({
//     params: generateSchemaFromType(typeDefinition, options)
//   }),
  
//   query: <T extends Record<string, any>>(typeDefinition: T, options?: { strict?: boolean }) => ({
//     querystring: generateSchemaFromType(typeDefinition, options)
//   })
// };

export const genSchema = <T extends Record<string, any>>(typeDefinition: T, options?: { strict?: boolean }) => ({
    schema: {
      body: generateSchemaFromType(typeDefinition, options),
      response: {
        200: generateSchemaFromType({
          'success': Boolean,
          'data?': Object,  // Object 為任意結構的 {..}
          'errCode': String,
          'errMsg': String
        })
      }
    }
  })