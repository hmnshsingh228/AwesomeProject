📱 React Native iOS App – Swift Native API Bridge

This project demonstrates how to call a native iOS API (Swift) from React Native using the React Native Bridge.
All network requests are executed natively in Swift; JavaScript only invokes the bridge.

🧰 Tech Stack

React Native

TypeScript

Swift (iOS Native Module)

URLSession

DummyJSON API

🚀 App Setup
1️⃣ Prerequisites

Make sure the following are installed:

Node.js ≥ 20

npm or yarn

Xcode ≥ 14

CocoaPods

Java 17 (required by React Native tooling)

Check versions:

node -v
java -version

2️⃣ Install dependencies
npm install

3️⃣ Install iOS pods
cd ios
pod install
cd ..

4️⃣ Run the app
npx react-native run-ios


⚠️ Always rebuild the app after changing Swift files.

🧩 Swift Bridge Explanation
Why use a Swift bridge?

Keeps API logic native

Avoids exposing secrets to JS

Better performance

Access to iOS-only features

JavaScript never calls fetch directly.

🏗 Architecture Overview
React Component
   ↓
Data Layer (TypeScript)
   ↓
Native Module Wrapper
   ↓
Swift Bridge
   ↓
URLSession (iOS)

🧠 Native Module Naming

Swift:

@objc(UserAPI)
class UserAPI: NSObject


JavaScript:

NativeModules.UserAPI


⚠️ The names must match exactly.

📁 Important Files
File	Purpose
UserAPI.swift	Swift native API implementation
UserAPI.m	Objective-C bridge export
UserAPIModule.ts	Typed NativeModule wrapper
userApi.ts	Data layer abstraction
🔁 Promise-based Bridge

Swift methods resolve or reject promises:

resolver resolve: RCTPromiseResolveBlock
rejecter reject: RCTPromiseRejectBlock


In JS, they are consumed using async/await.

📄 API Used
https://dummyjson.com/users

🔄 Pagination Logic (Explained)
Goal

Load users page by page from the Swift native module without loading everything at once.

Pagination State
const PAGE_SIZE = 20;

const [users, setUsers] = useState<User[]>([]);
const [total, setTotal] = useState(0);
const [skip, setSkip] = useState(0);
const [loading, setLoading] = useState(false);
const [loadingMore, setLoadingMore] = useState(false);

Variable	Purpose
PAGE_SIZE	Users per request
users	Loaded users
total	Total users from API
skip	Offset for pagination
loading	Initial load
loadingMore	Infinite scroll load
Core Pagination Function
const loadPage = async (currentSkip: number, append: boolean) => {
  const response = await getUsers(PAGE_SIZE, currentSkip);
  const newUsers = response.users ?? [];

  setTotal(response.total ?? 0);

  if (append) {
    setUsers(prev => [...prev, ...newUsers]);
  } else {
    setUsers(newUsers);
  }

  setSkip(currentSkip + newUsers.length);
};

How it works

Calls Swift native module

Passes limit and skip

Appends or replaces data

Updates skip based on items received

Infinite Scroll Trigger
const onEndReached = () => {
  if (loadingMore || loading || users.length >= total) return;
  loadPage(skip, true);
};

Prevents

Duplicate requests

Over-fetching

Loading past total count

Pull-to-Refresh
const onRefresh = () => {
  setSkip(0);
  loadPage(0, false);
};


✔ Resets pagination
✔ Reloads first page
✔ Clears previous data

🔍 Filter Logic (Explained)

Filtering is done client-side, after pagination.

Filter State
const [ageFilter, setAgeFilter] = useState('');
const [locationFilter, setLocationFilter] = useState('');

Filter Function
function filterUsers(
  users: User[],
  ageFilter: string,
  locationFilter: string,
): User[] {
  return users.filter(u => {
    const ageMatch =
      !ageFilter.trim() ||
      (() => {
        const n = parseInt(ageFilter.trim(), 10);
        if (Number.isNaN(n)) return true;
        return u.age === n;
      })();

    const loc = `${u.address?.city ?? ''} ${
      u.address?.state ?? ''
    }`.toLowerCase();

    const locationMatch =
      !locationFilter.trim() ||
      loc.includes(locationFilter.trim().toLowerCase());

    return ageMatch && locationMatch;
  });
}

Filtering Rules
Age Filter

Empty → allow all

Non-numeric → ignore

Numeric → exact match

Location Filter

Matches city or state

Case-insensitive

Partial match supported

Filtered Output
const filteredUsers = filterUsers(users, ageFilter, locationFilter);


Used directly by FlatList.


------------------------------------
## Screenshots

![DashboardScreen](screenshots/Dashboard.png)
![UserDetailScreen](screenshots/UserdetailScreen.png)
![AgeFilter](screenshots/filter.png)
![CityFilter](screenshots/filter2.png)
