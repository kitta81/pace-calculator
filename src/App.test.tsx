import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { INPUTS_KEY } from './domain/storage';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('保存済みの入力でペースと速度を表示する', () => {
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({
        version: 1,
        inputs: { distance: '10', hours: '0', minutes: '50', seconds: '0' },
      }),
    );
    render(<App />);
    expect(screen.getByRole('heading', { name: 'ペース計算ツール' })).toBeInTheDocument();
    const result = screen.getByLabelText('ペース計算の結果');
    expect(result).toHaveTextContent(`5'00"/km`);
    expect(result).toHaveTextContent('12.00 km/h');
    expect(result).toHaveTextContent('5km換算タイム25分');
  });

  it('初期値では10km・50分で5分/kmになる', () => {
    render(<App />);
    expect(screen.getByLabelText('ペース計算の結果')).toHaveTextContent(`5'00"/km`);
  });

  it('入力を変えると結果が更新され、入力が保存される', async () => {
    const user = userEvent.setup();
    render(<App />);
    const minutes = screen.getByLabelText('時間（分）');
    await user.clear(minutes);
    await user.type(minutes, '40');
    expect(screen.getByLabelText('ペース計算の結果')).toHaveTextContent(`4'00"/km`);
    const saved = JSON.parse(localStorage.getItem(INPUTS_KEY) ?? '{}') as {
      inputs: { minutes: string };
    };
    expect(saved.inputs.minutes).toBe('40');
  });

  it('距離が0ならエラーと — を表示する', async () => {
    const user = userEvent.setup();
    render(<App />);
    const distance = screen.getByLabelText('距離（km）');
    await user.clear(distance);
    await user.type(distance, '0');
    expect(screen.getByRole('alert')).toHaveTextContent('距離は0より大きい数');
    expect(screen.getByLabelText('ペース計算の結果')).toHaveTextContent('—');
  });

  it('初期値に戻すボタンが働く', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({
        version: 1,
        inputs: { distance: '5', hours: '1', minutes: '10', seconds: '30' },
      }),
    );
    render(<App />);
    await user.click(screen.getByRole('button', { name: '初期値に戻す' }));
    expect(screen.getByLabelText('距離（km）')).toHaveValue(10);
    expect(screen.getByLabelText('時間（分）')).toHaveValue(50);
  });

  it('結果をコピーすると全行がクリップボードへ入り成功表示になる', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...globalThis.navigator, clipboard: { writeText } });
    render(<App />);
    await user.click(screen.getByRole('button', { name: /コピーボタン/ }));
    expect(await screen.findByText('コピーしました')).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining(`1kmあたりのペース: 5'00"/km`));
    vi.unstubAllGlobals();
  });

  it('クリップボードが使えない場合は失敗表示になる', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('navigator', { ...globalThis.navigator, clipboard: undefined });
    render(<App />);
    await user.click(screen.getByRole('button', { name: /コピーボタン/ }));
    expect(await screen.findByText('コピーできませんでした')).toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
