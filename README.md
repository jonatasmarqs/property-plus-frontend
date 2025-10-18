# Property Plus - Frontend

A React Native mobile application for managing rural properties with Google Plus Code integration.

## Features

- **Property List**: View all your properties in an organized list
- **Map View**: See properties displayed on an interactive map with markers and polygons
- **Plus Code Integration**: Add properties using Google Plus Code for precise location
- **Address Geocoding**: Convert addresses to Plus Codes automatically
- **User Authentication**: Secure login and registration

## Tech Stack

- **React Native** with **Expo**
- **Expo Router** for file-based navigation
- **TypeScript** for type safety
- **Zustand** for state management
- **Axios** for API calls
- **React Native Maps** for map functionality
- **Google Geocoding API** for Plus Code integration

## Prerequisites

- Node.js 18+ and pnpm
- Expo CLI
- Android Studio (for Android development)
- Google Maps API Key

## Installation

1. Clone the repository
2. Install dependencies:

```bash
pnpm install
```

3. Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

4. Add your Google Maps API Key to `.env`:

```
EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
```

5. Update `app.json` with your Google Maps API Key for Android:

```json
{
  "expo": {
    "android": {
      "config": {
        "googleMaps": {
          "apiKey": "YOUR_GOOGLE_MAPS_API_KEY"
        }
      }
    }
  }
}
```

## Running the App

### Development

```bash
# Start Expo development server
pnpm start

# Run on Android
pnpm android

# Run on iOS
pnpm ios

# Run on Web
pnpm web
```

### Using Expo Go

1. Install Expo Go on your mobile device
2. Scan the QR code from the terminal
3. The app will load on your device

## Project Structure

```
property-plus-frontend/
├── app/                      # Expo Router pages
│   ├── (auth)/              # Authentication screens
│   │   ├── login.tsx
│   │   └── register.tsx
│   ├── (tabs)/              # Main app tabs
│   │   ├── index.tsx        # Property list
│   │   ├── map.tsx          # Map view
│   │   └── profile.tsx      # User profile
│   ├── _layout.tsx          # Root layout
│   └── modal.tsx            # Add/Edit property modal
├── components/              # Reusable components
│   ├── properties/
│   │   ├── PropertyCard.tsx
│   │   └── PropertyForm.tsx
│   ├── common/
│   └── map/
├── services/                # API services
│   ├── api.ts              # Backend API
│   └── geocoding.ts        # Google Geocoding API
├── store/                   # Zustand stores
│   ├── useAuthStore.ts
│   └── usePropertiesStore.ts
├── types/                   # TypeScript types
│   ├── index.ts
│   └── property.ts
├── constants/               # App constants
│   └── Colors.ts
└── assets/                  # Static assets
```

## Key Features Implementation

### 1. Property List

The property list screen (`app/(tabs)/index.tsx`) displays all user properties in a scrollable list with:
- Property name and location
- Plus Code display
- Area information
- Pull-to-refresh functionality
- Floating action button to add new properties

### 2. Map View

The map screen (`app/(tabs)/map.tsx`) shows properties on an interactive map with:
- Google Maps integration
- Property boundaries as polygons
- Markers at property centers
- Callouts with property information
- User location display
- Ability to focus on specific properties

### 3. Plus Code Integration

The property form (`components/properties/PropertyForm.tsx`) includes:
- Address to Plus Code conversion
- Plus Code validation
- Manual Plus Code entry
- Automatic coordinate retrieval
- Integration with Google Geocoding API

## API Integration

The app connects to the backend API for:
- User authentication
- Property CRUD operations
- Data synchronization

API configuration is managed in `services/api.ts` with automatic platform-specific URL handling for Android emulator.

## Environment Variables

- `EXPO_PUBLIC_API_URL`: Backend API URL
- `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY`: Google Maps API key for geocoding

## State Management

The app uses Zustand for global state management:

- **Auth Store** (`store/useAuthStore.ts`): User authentication state
- **Properties Store** (`store/usePropertiesStore.ts`): Property data and operations

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License

