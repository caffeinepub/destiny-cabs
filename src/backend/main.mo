import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";

actor {
  module Calculation {
    public func compare(a : Calculation, b : Calculation) : Order.Order {
      switch (Text.compare(a.carType, b.carType)) {
        case (#equal) { Text.compare(a.startPoint, b.startPoint) };
        case (order) { order };
      };
    };
  };

  type Calculation = {
    carType : Text;
    startPoint : Text;
    state : Text;
    district : Text;
    days : Nat;
    kilometers : Nat;
    totalCost : Nat;
  };

  type CalculationId = Text;

  let calculationHistory = Map.empty<CalculationId, Calculation>();

  // Add new calculation entry
  public shared ({ caller }) func saveCalculation(id : CalculationId, carType : Text, startPoint : Text, state : Text, district : Text, days : Nat, kilometers : Nat, totalCost : Nat) : async () {
    if (calculationHistory.containsKey(id)) {
      Runtime.trap("ID " # id # " already exists");
    };
    let calculation : Calculation = {
      carType;
      startPoint;
      state;
      district;
      days;
      kilometers;
      totalCost;
    };
    calculationHistory.add(id, calculation);
  };

  // Get all calculation entries
  public query ({ caller }) func getAllCalculations() : async [Calculation] {
    calculationHistory.values().toArray().sort();
  };

  // Get a single calculation by ID
  public query ({ caller }) func getCalculation(id : CalculationId) : async Calculation {
    let calculation = calculationHistory.get(id);
    switch (calculation) {
      case (null) {
        Runtime.trap("ID " # id # " not found");
      };
      case (?calculation) {
        calculation;
      };
    };
  };
};
