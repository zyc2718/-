
import React, { useEffect, useRef } from 'react';
import { SceneConfig } from '../types';
import { VERTEX_SHADER, FRAGMENT_SHADER } from '../services/shaderService';

interface RayTracerProps {
  config: SceneConfig;
}

const RayTracer: React.FC<RayTracerProps> = ({ config }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glRef = useRef<WebGLRenderingContext | null>(null);
  const programRef = useRef<WebGLProgram | null>(null);
  // 为 useRef 提供初始值 0 以修复 'Expected 1 arguments, but got 0' 错误
  const requestRef = useRef<number>(0);
  // 使用 ref 跟踪最新的 config，以解决在 requestAnimationFrame 闭包中引用旧 props 的问题
  const configRef = useRef<SceneConfig>(config);

  // 每次 config 改变时同步到 ref，确保渲染循环始终能获取最新配置
  useEffect(() => {
    configRef.current = config;
  }, [config]);

  const initGL = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl');
    if (!gl) {
      alert('您的浏览器不支持 WebGL');
      return;
    }
    glRef.current = gl;

    const createShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = createShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = createShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);
    programRef.current = program;

    // 全屏四边形
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1, 1, -1, -1, 1,
      -1, 1, 1, -1, 1, 1
    ]), gl.STATIC_DRAW);

    const positionLoc = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);
  };

  const render = () => {
    const gl = glRef.current;
    const program = programRef.current;
    if (!gl || !program) return;

    const canvas = canvasRef.current!;
    if (canvas.width !== canvas.clientWidth || canvas.height !== canvas.clientHeight) {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    gl.useProgram(program);

    // 从 configRef 中读取最新配置，而不是直接使用闭包中的 config
    const currentConfig = configRef.current;

    // 设置 Uniforms
    const resLoc = gl.getUniformLocation(program, 'resolution');
    gl.uniform2f(resLoc, canvas.width, canvas.height);

    const lightLoc = gl.getUniformLocation(program, 'lightPos');
    gl.uniform3f(lightLoc, currentConfig.lightPosition.x, currentConfig.lightPosition.y, currentConfig.lightPosition.z);

    const ambientLoc = gl.getUniformLocation(program, 'ambientIntensity');
    gl.uniform1f(ambientLoc, currentConfig.ambientIntensity);

    const shadowLoc = gl.getUniformLocation(program, 'shadowIntensity');
    gl.uniform1f(shadowLoc, currentConfig.shadowIntensity);

    // 设置球体数组数据
    const centers = new Float32Array(currentConfig.spheres.flatMap(s => [s.center.x, s.center.y, s.center.z]));
    const radii = new Float32Array(currentConfig.spheres.map(s => s.radius));
    const colors = new Float32Array(currentConfig.spheres.flatMap(s => [s.color.x, s.color.y, s.color.z]));
    const reflects = new Float32Array(currentConfig.spheres.map(s => s.reflectivity));

    gl.uniform3fv(gl.getUniformLocation(program, 'sphereCenters'), centers);
    gl.uniform1fv(gl.getUniformLocation(program, 'sphereRadii'), radii);
    gl.uniform3fv(gl.getUniformLocation(program, 'sphereColors'), colors);
    gl.uniform1fv(gl.getUniformLocation(program, 'sphereReflectivities'), reflects);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
    requestRef.current = requestAnimationFrame(render);
  };

  useEffect(() => {
    initGL();
    render();
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="w-full h-full block cursor-crosshair"
      style={{ touchAction: 'none' }}
    />
  );
};

export default RayTracer;
