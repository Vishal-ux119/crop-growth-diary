import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

export function WeatherCard() {
  const { theme, weather, weatherLoading, refreshWeather, openModal } = useApp();

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.locationBlock}>
          <Feather name="map-pin" size={13} color={theme.primary} />
          <Text style={[styles.city, { color: theme.text }]} numberOfLines={1}>
            {weather?.cityName ?? 'Loading location...'}
          </Text>
          <View
            style={[
              styles.statusPill,
              {
                backgroundColor: weather?.isLive ? theme.successBg : theme.warningBg,
              },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                { color: weather?.isLive ? theme.success : theme.warning },
              ]}
            >
              {weather?.isLive ? 'LIVE' : 'OFFLINE'}
            </Text>
          </View>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity
            onPress={() => refreshWeather(true)}
            style={[styles.iconBtn, { backgroundColor: theme.surfaceAlt }]}
            accessibilityLabel="Use GPS location"
          >
            <Feather name="navigation" size={14} color={theme.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => refreshWeather(false)}
            style={[styles.iconBtn, { backgroundColor: theme.surfaceAlt }]}
            accessibilityLabel="Refresh weather"
          >
            {weatherLoading ? (
              <ActivityIndicator size="small" color={theme.primary} />
            ) : (
              <Feather name="refresh-cw" size={14} color={theme.primary} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.mainRow}>
        <View style={styles.tempWrap}>
          <View style={[styles.weatherIconBox, { backgroundColor: theme.accentWaterBg }]}>
            <MaterialCommunityIcons
              name={weather?.icon ?? 'weather-partly-cloudy'}
              size={30}
              color={theme.accentWater}
            />
          </View>
          <View>
            <Text style={[styles.temp, { color: theme.text }]}>
              {weather ? `${weather.temperatureC}°C` : '--°C'}
            </Text>
            <Text style={[styles.condition, { color: theme.muted }]}>
              {weather?.condition ?? 'Fetching forecast...'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => openModal({ type: 'settings' })}
          accessibilityRole="button"
        >
          <Text style={[styles.changeCity, { color: theme.primary }]}>Change</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.metricsRow, { borderTopColor: theme.border }]}>
        <WeatherMetric
          icon="water-percent"
          label="Humidity"
          value={weather ? `${weather.humidityPercent}%` : '--'}
          color={theme.accentWater}
        />
        <WeatherMetric
          icon="weather-rainy"
          label="Rainfall"
          value={weather ? `${weather.rainfallMm} mm` : '--'}
          color={theme.primary}
        />
        <WeatherMetric
          icon="weather-windy"
          label="Wind"
          value={weather ? `${weather.windKmh} km/h` : '--'}
          color={theme.accentSand}
        />
      </View>
    </View>
  );
}

function WeatherMetric({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
  value: string;
  color: string;
}) {
  const { theme } = useApp();
  return (
    <View style={styles.metric}>
      <MaterialCommunityIcons name={icon} size={16} color={color} />
      <Text style={[styles.metricValue, { color: theme.text }]}>{value}</Text>
      <Text style={[styles.metricLabel, { color: theme.muted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: 1, padding: 15, marginTop: 14 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  locationBlock: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  city: { fontSize: 12.5, fontWeight: '700', flexShrink: 1 },
  statusPill: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  statusText: { fontSize: 8.5, fontWeight: '800', letterSpacing: 0.6 },
  actions: { flexDirection: 'row', gap: 6 },
  iconBtn: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  mainRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  tempWrap: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  weatherIconBox: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  temp: { fontSize: 28, fontWeight: '700', letterSpacing: -0.6 },
  condition: { fontSize: 12, marginTop: 1 },
  changeCity: { fontSize: 12, fontWeight: '700' },
  metricsRow: { flexDirection: 'row', borderTopWidth: 1, marginTop: 13, paddingTop: 12 },
  metric: { flex: 1, alignItems: 'center', gap: 2 },
  metricValue: { fontSize: 13, fontWeight: '700', marginTop: 2 },
  metricLabel: { fontSize: 10 },
});
