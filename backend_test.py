#!/usr/bin/env python3
"""
Backend API Testing for Vision Analysis Endpoint
Tests the FastAPI backend vision endpoint functionality
"""

import requests
import json
import base64
import sys
from io import BytesIO
from PIL import Image

# Get backend URL from frontend .env
def get_backend_url():
    try:
        with open('/app/frontend/.env', 'r') as f:
            for line in f:
                if line.startswith('REACT_APP_BACKEND_URL='):
                    return line.split('=', 1)[1].strip()
    except Exception as e:
        print(f"Error reading frontend .env: {e}")
        return None

def create_tiny_jpeg_base64():
    """Create a tiny valid JPEG image as base64"""
    # Create a 10x10 red image
    img = Image.new('RGB', (10, 10), color='red')
    buffer = BytesIO()
    img.save(buffer, format='JPEG', quality=95)
    img_bytes = buffer.getvalue()
    return base64.b64encode(img_bytes).decode('utf-8')

def test_health_endpoint(base_url):
    """Test GET /api/ endpoint"""
    print("\n=== Testing Health Endpoint ===")
    try:
        url = f"{base_url}/api/"
        print(f"Testing: GET {url}")
        
        response = requests.get(url, timeout=10)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get("message") == "Hello World":
                print("✅ Health endpoint working correctly")
                return True
            else:
                print("❌ Health endpoint returned unexpected message")
                return False
        else:
            print(f"❌ Health endpoint failed with status {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Health endpoint error: {e}")
        return False

def test_analyze_valid_image(base_url):
    """Test POST /api/analyze with valid base64 JPEG"""
    print("\n=== Testing Analyze Endpoint - Valid Image ===")
    try:
        url = f"{base_url}/api/analyze"
        print(f"Testing: POST {url}")
        
        # Create tiny valid JPEG
        image_b64 = create_tiny_jpeg_base64()
        print(f"Created base64 image (length: {len(image_b64)})")
        
        payload = {
            "image_base64": image_b64,
            "analysis_type": "general",
            "extract_json": True
        }
        
        headers = {"Content-Type": "application/json"}
        
        print("Sending request...")
        response = requests.post(url, json=payload, headers=headers, timeout=30)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 200:
            data = response.json()
            
            # Check required fields
            required_fields = ["analysis_type", "raw_analysis", "structured_data", "model_used"]
            missing_fields = [field for field in required_fields if field not in data]
            
            if missing_fields:
                print(f"❌ Missing required fields: {missing_fields}")
                return False
            
            # Check field values
            if not data["raw_analysis"]:
                print("❌ raw_analysis is empty")
                return False
                
            if data["analysis_type"] != "general":
                print(f"❌ analysis_type mismatch: expected 'general', got '{data['analysis_type']}'")
                return False
                
            print("✅ Valid image analysis working correctly")
            print(f"  - Analysis Type: {data['analysis_type']}")
            print(f"  - Raw Analysis Length: {len(data['raw_analysis'])}")
            print(f"  - Structured Data: {'Present' if data['structured_data'] else 'None'}")
            print(f"  - Model Used: {data['model_used']}")
            return True
            
        else:
            print(f"❌ Analyze endpoint failed with status {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Analyze endpoint error: {e}")
        return False

def test_analyze_invalid_base64(base_url):
    """Test POST /api/analyze with invalid base64"""
    print("\n=== Testing Analyze Endpoint - Invalid Base64 ===")
    try:
        url = f"{base_url}/api/analyze"
        print(f"Testing: POST {url}")
        
        payload = {
            "image_base64": "invalid_base64_data_here",
            "analysis_type": "general",
            "extract_json": True
        }
        
        headers = {"Content-Type": "application/json"}
        
        print("Sending request with invalid base64...")
        response = requests.post(url, json=payload, headers=headers, timeout=10)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 200:
            data = response.json()
            
            if data.get("raw_analysis") == "Invalid base64 image data":
                print("✅ Invalid base64 handled gracefully")
                return True
            else:
                print(f"❌ Unexpected response for invalid base64: {data.get('raw_analysis')}")
                return False
        else:
            print(f"❌ Invalid base64 test failed with status {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Invalid base64 test error: {e}")
        return False

def test_analyze_long_prompt(base_url):
    """Test POST /api/analyze with very long custom prompt"""
    print("\n=== Testing Analyze Endpoint - Long Prompt ===")
    try:
        url = f"{base_url}/api/analyze"
        print(f"Testing: POST {url}")
        
        # Create tiny valid JPEG
        image_b64 = create_tiny_jpeg_base64()
        
        # Create very long prompt
        long_prompt = "Analyze this image in great detail. " * 100  # ~3000 characters
        
        payload = {
            "image_base64": image_b64,
            "analysis_type": "general",
            "custom_prompt": long_prompt,
            "extract_json": True
        }
        
        headers = {"Content-Type": "application/json"}
        
        print(f"Sending request with long prompt (length: {len(long_prompt)})...")
        response = requests.post(url, json=payload, headers=headers, timeout=30)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get("raw_analysis") and data["raw_analysis"] != "Invalid base64 image data":
                print("✅ Long prompt handled successfully")
                return True
            else:
                print("❌ Long prompt test failed - no valid analysis returned")
                return False
        else:
            print(f"❌ Long prompt test failed with status {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Long prompt test error: {e}")
        return False

def test_analyze_missing_prompt(base_url):
    """Test POST /api/analyze without custom prompt (uses default)"""
    print("\n=== Testing Analyze Endpoint - Missing Prompt (Default) ===")
    try:
        url = f"{base_url}/api/analyze"
        print(f"Testing: POST {url}")
        
        # Create tiny valid JPEG
        image_b64 = create_tiny_jpeg_base64()
        
        payload = {
            "image_base64": image_b64,
            "analysis_type": "eye",  # Should use eye-specific default prompt
            "extract_json": True
        }
        
        headers = {"Content-Type": "application/json"}
        
        print("Sending request without custom_prompt (should use default)...")
        response = requests.post(url, json=payload, headers=headers, timeout=30)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get("raw_analysis") and data["raw_analysis"] != "Invalid base64 image data":
                print("✅ Missing prompt handled successfully (used default)")
                print(f"  - Analysis Type: {data['analysis_type']}")
                return True
            else:
                print("❌ Missing prompt test failed - no valid analysis returned")
                return False
        else:
            print(f"❌ Missing prompt test failed with status {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Missing prompt test error: {e}")
        return False

def main():
    print("🧪 Backend Vision API Testing")
    print("=" * 50)
    
    # Get backend URL
    backend_url = get_backend_url()
    if not backend_url:
        print("❌ Could not get backend URL from frontend/.env")
        sys.exit(1)
    
    print(f"Backend URL: {backend_url}")
    
    # Run all tests
    tests = [
        ("Health Endpoint", test_health_endpoint),
        ("Valid Image Analysis", test_analyze_valid_image),
        ("Invalid Base64 Handling", test_analyze_invalid_base64),
        ("Long Prompt Handling", test_analyze_long_prompt),
        ("Missing Prompt (Default)", test_analyze_missing_prompt)
    ]
    
    results = {}
    
    for test_name, test_func in tests:
        try:
            results[test_name] = test_func(backend_url)
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {e}")
            results[test_name] = False
    
    # Summary
    print("\n" + "=" * 50)
    print("🏁 TEST SUMMARY")
    print("=" * 50)
    
    passed = sum(1 for result in results.values() if result)
    total = len(results)
    
    for test_name, result in results.items():
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} {test_name}")
    
    print(f"\nOverall: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All tests passed!")
        return 0
    else:
        print("⚠️  Some tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())