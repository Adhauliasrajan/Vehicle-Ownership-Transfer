// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract VehicleRegistry {
    struct Vehicle {
        uint vehicleId;
        string model;
        address currentOwner;
    }

    mapping(uint => Vehicle) public vehicles;
    mapping(uint => address) public pendingTransfers; // vehicleId => buyer

    function registerVehicle(uint _id, string memory _model) public {
        require(vehicles[_id].vehicleId == 0, "Vehicle already registered");
        vehicles[_id] = Vehicle(_id, _model, msg.sender);
    }

    function requestTransfer(uint _id, address _buyer) public {
        require(vehicles[_id].vehicleId != 0, "Vehicle not registered");
        require(vehicles[_id].currentOwner == msg.sender, "Only owner can request transfer");
        pendingTransfers[_id] = _buyer;
    }

    function approveTransfer(uint _id) public {
        require(vehicles[_id].vehicleId != 0, "Vehicle not registered");
        require(pendingTransfers[_id] != address(0), "Transfer not requested");
        require(vehicles[_id].currentOwner == msg.sender, "Only owner can approve");

        vehicles[_id].currentOwner = pendingTransfers[_id];
        pendingTransfers[_id] = address(0); // Clear request
    }

    function getOwner(uint _id) public view returns (address) {
        return vehicles[_id].currentOwner;
    }
}
