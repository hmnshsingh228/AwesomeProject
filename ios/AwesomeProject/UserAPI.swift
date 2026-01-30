import Foundation
import React

private let baseURL = "https://dummyjson.com/users"

@objc(UserAPI)
class UserAPI: NSObject {

  @objc static func requiresMainQueueSetup() -> Bool {
    return false
  }

  @objc(getUsersWithLimit:skip:resolver:rejecter:)
  func getUsers(_ limit: NSNumber, skip: NSNumber, resolver resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
    let urlString = "\(baseURL)?limit=\(limit.intValue)&skip=\(skip.intValue)"
    guard let url = URL(string: urlString) else {
      reject("INVALID_URL", "Invalid URL: \(urlString)", nil)
      return
    }

    var request = URLRequest(url: url)
    request.httpMethod = "GET"

    let task = URLSession.shared.dataTask(with: request) { [weak self] data, response, error in
      if let error = error {
        reject("NETWORK_ERROR", error.localizedDescription, error)
        return
      }

      guard let data = data else {
        reject("NO_DATA", "No data received", nil)
        return
      }

      guard let httpResponse = response as? HTTPURLResponse, (200...299).contains(httpResponse.statusCode) else {
        let statusCode = (response as? HTTPURLResponse)?.statusCode ?? -1
        reject("HTTP_ERROR", "HTTP error: \(statusCode)", nil)
        return
      }

      do {
        if let json = try JSONSerialization.jsonObject(with: data) as? [String: Any] {
          resolve(json)
        } else {
          reject("PARSE_ERROR", "Failed to parse response", nil)
        }
      } catch {
        reject("PARSE_ERROR", error.localizedDescription, error)
      }
    }
    task.resume()
  }

  @objc(getUserById:resolver:rejecter:)
  func getUserById(_ userId: NSNumber, resolver resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
    let urlString = "\(baseURL)/\(userId.intValue)"
    guard let url = URL(string: urlString) else {
      reject("INVALID_URL", "Invalid URL: \(urlString)", nil)
      return
    }

    var request = URLRequest(url: url)
    request.httpMethod = "GET"

    let task = URLSession.shared.dataTask(with: request) { data, response, error in
      if let error = error {
        reject("NETWORK_ERROR", error.localizedDescription, error)
        return
      }

      guard let data = data else {
        reject("NO_DATA", "No data received", nil)
        return
      }

      guard let httpResponse = response as? HTTPURLResponse, (200...299).contains(httpResponse.statusCode) else {
        let statusCode = (response as? HTTPURLResponse)?.statusCode ?? -1
        reject("HTTP_ERROR", "HTTP error: \(statusCode)", nil)
        return
      }

      do {
        if let json = try JSONSerialization.jsonObject(with: data) as? [String: Any] {
          resolve(json)
        } else {
          reject("PARSE_ERROR", "Failed to parse response", nil)
        }
      } catch {
        reject("PARSE_ERROR", error.localizedDescription, error)
      }
    }
    task.resume()
  }
}
