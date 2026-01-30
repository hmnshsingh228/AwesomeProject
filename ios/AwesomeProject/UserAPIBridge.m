#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(UserAPI, NSObject)

RCT_EXTERN_METHOD(getUsersWithLimit:(nonnull NSNumber *)limit
                  skip:(nonnull NSNumber *)skip
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(getUserById:(nonnull NSNumber *)userId
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

@end
