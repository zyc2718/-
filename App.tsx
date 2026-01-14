
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import RayTracer from './components/RayTracer';
import { INITIAL_SCENE } from './constants';
import { SceneConfig } from './types';

const App: React.FC = () => {
  const [sceneConfig, setSceneConfig] = useState<SceneConfig>(INITIAL_SCENE);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-black text-white selection:bg-blue-500/30">
      {/* 侧边栏控制面板 */}
      <Sidebar 
        config={sceneConfig} 
        onChange={setSceneConfig} 
      />

      {/* 主渲染视口 */}
      <main className="flex-1 relative overflow-hidden flex flex-col">
        {/* 顶部状态栏 */}
        <header className="absolute top-0 left-0 right-0 p-6 z-10 pointer-events-none bg-gradient-to-b from-black/60 to-transparent">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-white drop-shadow-md">
                实时光线追踪 <span className="text-blue-500 font-light ml-1">LAB</span>
              </h1>
              <p className="text-zinc-400 text-sm mt-1 flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                渲染状态: 实时响应 (60 FPS)
              </p>
            </div>
            <div className="bg-zinc-900/80 backdrop-blur-md border border-zinc-800 px-4 py-2 rounded-full pointer-events-auto shadow-xl">
              <p className="text-xs font-mono text-zinc-300">
                分辨率: 100% 视口填充 | 阴影: 硬阴影 + 基础反射
              </p>
            </div>
          </div>
        </header>

        {/* 渲染区域 */}
        <div className="flex-1 bg-zinc-950">
          <RayTracer config={sceneConfig} />
        </div>

        {/* 底部信息浮层 */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-4 z-10">
          <div className="px-5 py-3 bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-2xl shadow-2xl flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-500">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
            </div>
            <div>
              <p className="text-xs font-bold text-white">光线步进算法</p>
              <p className="text-[10px] text-zinc-500">正在计算: 反射/阴影/棋盘格/菲涅尔效应</p>
            </div>
          </div>
        </div>

        {/* 装饰线 */}
        <div className="absolute inset-0 pointer-events-none border-[12px] border-zinc-900/10"></div>
      </main>

      {/* 字体支持样式 - 确保全中文支持 */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #18181b;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #3f3f46;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #52525b;
        }
      `}</style>
    </div>
  );
};

export default App;
