import { NextResponse } from 'next/server';
import { agentOpenApi } from '../../../../../lib/agent-openapi.js';

// API 仕様（公開・認証不要）。AI エージェントはこの URL だけ渡せば使い方が分かる
export function GET(request) {
  return NextResponse.json(agentOpenApi(new URL(request.url).origin));
}
