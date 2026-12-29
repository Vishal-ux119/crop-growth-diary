import 'dart:convert';
import 'package:http/http.dart' as http;
import '../data/models/models.dart';

class WeatherService {
  static String _mapCode(int code) {
    if (code == 0) return 'Clear sky';
    if (code == 1 || code == 2) return 'Partly cloudy';
    if (code == 3) return 'Overcast';
    if (code >= 45 && code <= 48) return 'Foggy';
    if (code >= 51 && code <= 57) return 'Light drizzle';
    if (code >= 61 && code <= 67) return 'Rainfall';
    if (code >= 80 && code <= 82) return 'Rain showers';
    if (code >= 95) return 'Thunderstorm';
    return 'Pleasant';
  }

  static Future<WeatherData> fetch(double lat, double lon, String cityName) async {
    final uri = Uri.parse(
      'https://api.open-meteo.com/v1/forecast'
      '?latitude=$lat&longitude=$lon'
      '&current=temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m'
      '&timezone=auto',
    );
    try {
      final res = await http.get(uri).timeout(const Duration(seconds: 7));
      if (res.statusCode == 200) {
        final data = jsonDecode(res.body) as Map<String, dynamic>;
        final current = data['current'] as Map<String, dynamic>?;
        if (current != null) {
          final code = (current['weather_code'] as num?)?.toInt() ?? 1;
          final rain = ((current['rain'] ?? current['precipitation']) as num?)?.toDouble() ?? 0.0;
          final now = DateTime.now();
          final timeStr = '${now.hour.toString().padLeft(2, '0')}:${now.minute.toString().padLeft(2, '0')}';
          return WeatherData(
            temperatureC: ((current['temperature_2m'] as num?)?.toDouble() ?? 26).round(),
            humidityPercent: ((current['relative_humidity_2m'] as num?)?.toDouble() ?? 62).round(),
            rainfallMm: double.parse(rain.toStringAsFixed(1)),
            windKmh: ((current['wind_speed_10m'] as num?)?.toDouble() ?? 10).round(),
            condition: _mapCode(code),
            cityName: cityName,
            isLive: true,
            updatedAt: timeStr,
          );
        }
      }
    } catch (_) {
      // Offline estimate fallback
    }
    return WeatherData(
      temperatureC: 27,
      humidityPercent: 62,
      rainfallMm: 0.4,
      windKmh: 11,
      condition: 'Partly cloudy',
      cityName: cityName,
      isLive: false,
      updatedAt: 'Offline estimate',
    );
  }
}
