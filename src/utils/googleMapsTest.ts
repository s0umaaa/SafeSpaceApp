const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY;
const MELBOURNE_CENTER = {
  lat: -37.8136,
  lng: 144.9631
};

export interface APITestResult {
  test: string;
  success: boolean;
  message: string;
  data?: any;
  error?: string;
}

export const testMapsAPIAvailability = async (): Promise<APITestResult> => {
  try {
    const url = `https://maps.googleapis.com/maps/api/js?key=${API_KEY}&libraries=places`;
    const response = await fetch(url);
    
    return {
      test: 'Maps API Availability',
      success: response.ok,
      message: response.ok ? 'Google Maps API is accessible' : 'Failed to access Google Maps API',
      data: { status: response.status, url }
    };
  } catch (error) {
    return {
      test: 'Maps API Availability',
      success: false,
      message: 'Network error accessing Google Maps API',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

export const testGeocodingAPI = async (): Promise<APITestResult> => {
  try {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${MELBOURNE_CENTER.lat},${MELBOURNE_CENTER.lng}&key=${API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();
    
    return {
      test: 'Geocoding API',
      success: data.status === 'OK',
      message: data.status === 'OK' 
        ? `Found address: ${data.results[0]?.formatted_address || 'Unknown'}`
        : `Geocoding failed: ${data.status}`,
      data: data.results?.[0]
    };
  } catch (error) {
    return {
      test: 'Geocoding API',
      success: false,
      message: 'Failed to test Geocoding API',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

export const testPlacesAPI = async (): Promise<APITestResult> => {
  try {
    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${MELBOURNE_CENTER.lat},${MELBOURNE_CENTER.lng}&radius=1000&type=establishment&key=${API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();
    
    return {
      test: 'Places API',
      success: data.status === 'OK',
      message: data.status === 'OK' 
        ? `Found ${data.results?.length || 0} places near Melbourne CBD`
        : `Places search failed: ${data.status}`,
      data: { count: data.results?.length || 0, status: data.status }
    };
  } catch (error) {
    return {
      test: 'Places API',
      success: false,
      message: 'Failed to test Places API',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

export const testStaticMapsAPI = async (): Promise<APITestResult> => {
  try {
    const url = `https://maps.googleapis.com/maps/api/staticmap?center=${MELBOURNE_CENTER.lat},${MELBOURNE_CENTER.lng}&zoom=14&size=400x300&maptype=roadmap&key=${API_KEY}`;
    const response = await fetch(url, { method: 'HEAD' });
    
    return {
      test: 'Static Maps API',
      success: response.ok,
      message: response.ok 
        ? 'Static Maps API is working'
        : `Static Maps failed: ${response.status}`,
      data: { status: response.status, contentType: response.headers.get('content-type') }
    };
  } catch (error) {
    return {
      test: 'Static Maps API',
      success: false,
      message: 'Failed to test Static Maps API',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

export const runAllAPITests = async (): Promise<APITestResult[]> => {
  console.log('🧪 Starting Google Maps API Tests...');
  
  const tests = [
    testMapsAPIAvailability,
    testGeocodingAPI,
    testPlacesAPI,
    testStaticMapsAPI
  ];
  
  const results: APITestResult[] = [];
  
  for (const test of tests) {
    try {
      const result = await test();
      results.push(result);
      console.log(`${result.success ? '✅' : '❌'} ${result.test}: ${result.message}`);
    } catch (error) {
      results.push({
        test: 'Unknown Test',
        success: false,
        message: 'Test execution failed',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
  
  const successCount = results.filter(r => r.success).length;
  console.log(`📊 API Tests completed: ${successCount}/${results.length} passed`);
  
  return results;
};

export const testAPIKey = async (): Promise<APITestResult> => {
  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    return {
      test: 'API Key Validation',
      success: false,
      message: 'API key is not configured',
      error: 'Missing or invalid API key'
    };
  }

  try {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=Melbourne+CBD&key=${API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.status === 'REQUEST_DENIED') {
      return {
        test: 'API Key Validation',
        success: false,
        message: 'API key is invalid or restricted',
        error: data.error_message || 'Request denied'
      };
    }
    
    return {
      test: 'API Key Validation',
      success: data.status === 'OK',
      message: data.status === 'OK' ? 'API key is valid and working' : `API returned: ${data.status}`,
      data: { status: data.status, keyPrefix: API_KEY.substring(0, 10) + '...' }
    };
  } catch (error) {
    return {
      test: 'API Key Validation',
      success: false,
      message: 'Failed to validate API key',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};