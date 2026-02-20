import '@testing-library/jest-native/extend-expect';

// Mock expo module entirely to avoid installGlobal issues
jest.mock('expo', () => ({
    registerRootComponent: jest.fn(),
}));

// Mock Expo constants
jest.mock('expo-constants', () => ({
    manifest: { extra: { googlePlacesApiKey: 'TEST_KEY' } }
}));

// Mock Supabase
jest.mock('@/lib/supabase', () => ({
    supabase: {
        from: jest.fn(() => ({
            select: jest.fn().mockReturnThis(),
            eq: jest.fn().mockReturnThis(),
            single: jest.fn(),
            insert: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
        })),
        rpc: jest.fn(),
        auth: {
            getUser: jest.fn(),
            signInWithPassword: jest.fn(),
        }
    }
}));

// Mock Google Places Service
jest.mock('@/services/googlePlaces', () => ({
    googlePlaces: {
        textSearch: jest.fn(),
        getDetails: jest.fn(),
    }
}));

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () =>
    require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Mock Alert
jest.mock('react-native/Libraries/Alert/Alert', () => ({
    alert: jest.fn(),
}));
