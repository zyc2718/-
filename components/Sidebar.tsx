
import React from 'react';
import { SceneConfig, Sphere } from '../types';

interface SidebarProps {
  config: SceneConfig;
  onChange: (config: SceneConfig) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ config, onChange }) => {
  const updateLight = (axis: 'x' | 'y' | 'z', value: number) => {
    onChange({
      ...config,
      lightPosition: { ...config.lightPosition, [axis]: value }
    });
  };

  const updateSphere = (id: string, field: keyof Sphere, value: any) => {
    onChange({
      ...config,
      spheres: config.spheres.map(s => s.id === id ? { ...s, [field]: value } : s)
    });
  };

  return (
    <div className="w-80 h-full bg-zinc-900 border-r border-zinc-800 p-6 overflow-y-auto custom-scrollbar">
      <h2 className="text-xl font-bold mb-8 flex items-center gap-2">
        <span className="w-2 h-6 bg-blue-500 rounded-full"></span>
        渲染引擎配置
      </h2>

      {/* 光源设置 */}
      <section className="mb-8">
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">光源控制</h3>
        <div className="space-y-4">
          <div>
            <label className="text-xs text-zinc-500 mb-1 block">X 轴位置: {config.lightPosition.x.toFixed(1)}</label>
            <input 
              type="range" min="-10" max="10" step="0.1" 
              value={config.lightPosition.x}
              onChange={(e) => updateLight('x', parseFloat(e.target.value))}
              className="w-full accent-blue-500 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500 mb-1 block">Y 轴位置 (高度): {config.lightPosition.y.toFixed(1)}</label>
            <input 
              type="range" min="0" max="10" step="0.1" 
              value={config.lightPosition.y}
              onChange={(e) => updateLight('y', parseFloat(e.target.value))}
              className="w-full accent-blue-500 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500 mb-1 block">阴影强度: {config.shadowIntensity.toFixed(2)}</label>
            <input 
              type="range" min="0" max="1" step="0.01" 
              value={config.shadowIntensity}
              onChange={(e) => onChange({...config, shadowIntensity: parseFloat(e.target.value)})}
              className="w-full accent-blue-500 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>
      </section>

      {/* 物体设置 */}
      <section className="mb-8">
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">物体材质</h3>
        {config.spheres.map((sphere, idx) => (
          <div key={sphere.id} className="mb-6 p-4 bg-zinc-800/50 rounded-xl border border-zinc-700/50">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold text-zinc-300">球体 #{idx + 1}</span>
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: `rgb(${sphere.color.x * 255}, ${sphere.color.y * 255}, ${sphere.color.z * 255})` }}
              ></div>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-[10px] text-zinc-500 mb-1 block">反射率 (Reflectivity)</label>
                <input 
                  type="range" min="0" max="1" step="0.01" 
                  value={sphere.reflectivity}
                  onChange={(e) => updateSphere(sphere.id, 'reflectivity', parseFloat(e.target.value))}
                  className="w-full accent-emerald-500 h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer"
                />
              </div>
              <div>
                <label className="text-[10px] text-zinc-500 mb-1 block">半径</label>
                <input 
                  type="range" min="0.1" max="2.5" step="0.1" 
                  value={sphere.radius}
                  onChange={(e) => updateSphere(sphere.id, 'radius', parseFloat(e.target.value))}
                  className="w-full accent-emerald-500 h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          </div>
        ))}
      </section>

      <div className="text-[10px] text-zinc-600 mt-auto pt-4 border-t border-zinc-800">
        <p>© 2024 RayTracer Lab</p>
        <p>基于 WebGL 片元着色器实时计算</p>
      </div>
    </div>
  );
};

export default Sidebar;
