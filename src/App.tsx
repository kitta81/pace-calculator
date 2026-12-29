import {
  Button,
  Card,
  Container,
  Group,
  MantineProvider,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useEffect, useState } from 'react';
import { ResultCard } from './components/ResultCard';
import {
  calcPace,
  formatDistance,
  formatDuration,
  formatFiveKmTime,
  formatPace,
  formatSpeed,
} from './domain/logic';
import { loadInputs, saveInputs } from './domain/storage';
import { defaultInputs, type CalcInputs } from './domain/types';

export default function App() {
  const [inputs, setInputs] = useState<CalcInputs>(() => loadInputs());

  useEffect(() => {
    saveInputs(inputs);
  }, [inputs]);

  function update(key: keyof CalcInputs) {
    return (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.currentTarget.value;
      setInputs((prev) => ({ ...prev, [key]: value }));
    };
  }

  const result = calcPace(inputs.distance, inputs.hours, inputs.minutes, inputs.seconds);

  return (
    <MantineProvider defaultColorScheme="auto">
      <Container size="sm" py="xl">
        <Stack gap="lg">
          <div>
            <Title order={1}>ペース計算ツール</Title>
            <Text c="dimmed">
              距離と時間を入力すると、1kmあたりのペースと速度を即計算します。入力はブラウザの
              localStorage に保存され、再訪時に復元されます。
            </Text>
          </div>

          <Card withBorder padding="lg">
            <Stack gap="md">
              <Title order={2} size="h4">
                距離と時間
              </Title>
              <TextInput
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                label="距離（km）"
                aria-label="距離（km）"
                value={inputs.distance}
                onChange={update('distance')}
              />
              <Group grow>
                <TextInput
                  type="number"
                  inputMode="numeric"
                  min={0}
                  label="時間（時）"
                  aria-label="時間（時）"
                  value={inputs.hours}
                  onChange={update('hours')}
                />
                <TextInput
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={59}
                  label="時間（分）"
                  aria-label="時間（分）"
                  value={inputs.minutes}
                  onChange={update('minutes')}
                />
                <TextInput
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={59}
                  label="時間（秒）"
                  aria-label="時間（秒）"
                  value={inputs.seconds}
                  onChange={update('seconds')}
                />
              </Group>
              {result === null && (
                <Text c="red" size="sm" role="alert">
                  距離は0より大きい数、時間は合計1秒以上で、分・秒は0〜59の整数で入力してください。
                </Text>
              )}
              <ResultCard
                copyable
                label="ペース計算の結果"
                rows={[
                  {
                    label: '1kmあたりのペース',
                    value: result ? formatPace(result.paceSecondsPerKm) : '—',
                    emphasized: true,
                  },
                  {
                    label: '速度',
                    value: result ? formatSpeed(result.speedKmh) : '—',
                    emphasized: true,
                  },
                  {
                    label: '5km換算タイム',
                    value: result ? formatFiveKmTime(result.paceSecondsPerKm) : '—',
                  },
                  {
                    label: '距離',
                    value: result ? formatDistance(result.distanceKm) : '—',
                  },
                  {
                    label: '合計時間',
                    value: result ? formatDuration(result.totalSeconds) : '—',
                  },
                ]}
              />
              <Text c="dimmed" size="sm">
                ペースは合計時間を距離で割った1kmあたりの時間です（秒は四捨五入）。
              </Text>
            </Stack>
          </Card>

          <Button variant="default" onClick={() => setInputs(defaultInputs())}>
            初期値に戻す
          </Button>
        </Stack>
      </Container>
    </MantineProvider>
  );
}
