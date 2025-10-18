// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract VehicleRegistry {
    struct Vehicle {
        uint vehicleId;
        string model;
        address currentOwner;
    }

    mapping(uint => Vehicle) public vehicles;
    mapping(uint => address) public transferRequests;

    // Register vehicle (admin)
    function registerVehicle(uint _id, string memory _model) public {
        require(vehicles[_id].vehicleId == 0, "Vehicle already registered");
        vehicles[_id] = Vehicle(_id, _model, msg.sender);
    }

    // Request transfer (seller)
    function requestTransfer(uint _id, address _buyer) public {
        require(vehicles[_id].currentOwner == msg.sender, "Only owner can transfer");
        transferRequests[_id] = _buyer;
    }

    // Approve transfer (buyer)
    function approveTransfer(uint _id) public {
        require(transferRequests[_id] == msg.sender, "Not requested for you");
        vehicles[_id].currentOwner = msg.sender;
        transferRequests[_id] = address(0);
    }

    // Verify owner
    function getOwner(uint _id) public view returns (address) {
        return vehicles[_id].currentOwner;
    }
}
