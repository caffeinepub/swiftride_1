# SWIFTRIDE

## Current State
Full-stack React + Motoko ride-hailing app with:
- Landing page with hero, features, how-it-works, stats, CTA
- AuthPage: Internet Identity login + rider/driver registration forms
- RiderDashboard: book ride, active ride status, history, profile tabs
- DriverDashboard: availability toggle, accept/start/complete ride, history, profile tabs
- AdminDashboard: approve/suspend drivers, view all rides
- Navbar: dynamic links based on role
- 11 zones from Dum Dum to Barrackpore already seeded in backend
- OKLCH design tokens, Bricolage Grotesque / Sora fonts, amber + navy brand palette
- Framer Motion animations

## Requested Changes (Diff)

### Add
- **Driver Matching Page** (simulated): After booking, show a visually rich grid/list of 4–6 nearby driver cards. Each card: avatar with gradient initial, driver name, vehicle type emoji, star rating (filled stars), ETA badge ("~3 min"), zone tag, and a "Select Driver" button. Animate cards in with staggered entrance. Clicking "Select Driver" transitions to the Ride Tracking page.
- **Ride Tracking Page** (simulated): Full-width fake map using a styled dark gradient background with animated road lines. Two location markers (green dot = pickup, red pin = drop). Animated car SVG icon that moves along a path from pickup to drop using CSS keyframes. Status ticker: cycles through "Driver arriving in 3 min", "Driver is nearby", "Ride in progress", "You have arrived!" with auto-advance. Shows driver mini-card at bottom (name, vehicle, rating, phone). "Complete Ride" button transitions to Ride Confirmation page.
- **Ride Confirmation Page** (simulated): Shows ride summary card — driver name + avatar, vehicle, route (pickup → drop), final fare, trip duration, date/time. Large green checkmark animation. Star rating UI (5 stars, clickable). "Book Another Ride" button goes back to rider dashboard book tab. "View History" button goes to history tab.
- **Enhanced Landing Page Hero**: Add a CSS animated car silhouette (SVG) that glides across the hero section from right to left in a loop. Add a subtle road/motion lines decorative element.
- **Drivers Section on Landing Page**: Add a "Meet Our Drivers" preview section showing 3 sample driver cards (photo placeholder, name, rating, zone, vehicle type) to improve prototype demo quality.
- **Demo Mode Banner**: Small dismissible banner on the landing page and auth page indicating this is a BCA project prototype demo.
- **Loading Screen**: Branded splash screen (SwiftRide logo + spinner) shown for 1.5s on initial app load.

### Modify
- **RiderDashboard Book Tab**: After clicking "Book Ride" button successfully, navigate to the new Driver Matching page instead of just showing the active ride card.
- **LandingPage**: Inject the animated car SVG and the drivers preview section between Features and How It Works sections. Update hero tagline to feel more dynamic.
- **AuthPage**: Add a subtle demo/prototype banner below the heading.
- **Navbar**: Add "Drivers" nav link on landing page for non-authenticated users (scrolls to drivers section).

### Remove
- Nothing removed; all existing functionality preserved.

## Implementation Plan

1. Create `src/pages/DriverMatchingPage.tsx` — simulated driver cards with staggered animation, "Select Driver" → navigate to `/tracking`
2. Create `src/pages/RideTrackingPage.tsx` — fake map with CSS animated car SVG, status ticker, driver mini-card, "Complete Ride" → navigate to `/confirmation`
3. Create `src/pages/RideConfirmationPage.tsx` — summary card, checkmark animation, star rating, CTA buttons
4. Create `src/components/AnimatedCar.tsx` — reusable CSS animated SVG car component
5. Update `App.tsx` — add routes for `/matching`, `/tracking`, `/confirmation`
6. Update `LandingPage.tsx` — add animated car to hero, add drivers preview section
7. Update `RiderDashboard.tsx` — navigate to `/matching` after successful ride booking
8. Update `AuthPage.tsx` — add demo banner
9. Add `animate-car-drive` keyframe to `tailwind.config.js` and `index.css`
