# Tidewell iOS app: release notes for build 1.8.0 (214)

Client: Tidewell (a wellness app). Contact on WhatsApp: the founder, who tests
the app on TestFlight.

The client asked on 1 December for saved filters on the Discover screen. This
build adds them: a user can save a filter set and pick it again from a list.

Also in this build (not requested by the client):
- dark mode colour fixes on the profile screen;
- refactor of the Discover data layer to a repository class;
- six small internal fixes (crash on empty search, image cache size, analytics
  event names, two layout fixes, localisation keys);
- Firestore query now uses a composite index.

The build is available in TestFlight since today.
