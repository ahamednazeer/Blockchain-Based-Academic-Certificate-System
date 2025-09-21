// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract CertificateNFT is ERC721, Ownable {
    uint256 private _nextTokenId;

    struct CertificateData {
        string studentName;
        string degree;
        string year;
        string ipfsHash;
        bool isRevoked;
    }

    mapping(uint256 => CertificateData) public certificates;

    event CertificateIssued(uint256 tokenId, address to, string ipfsHash);
    event CertificateRevoked(uint256 tokenId);

    constructor() ERC721("Academic Certificate", "CERT") Ownable(msg.sender) {}

    function issueCertificate(address to, string memory studentName, string memory degree, string memory year, string memory ipfsHash) public onlyOwner returns (uint256) {
        uint256 tokenId = _nextTokenId++;
        _mint(to, tokenId);
        certificates[tokenId] = CertificateData(studentName, degree, year, ipfsHash, false);
        emit CertificateIssued(tokenId, to, ipfsHash);
        return tokenId;
    }

    function revokeCertificate(uint256 tokenId) public onlyOwner {
        require(_ownerOf(tokenId) != address(0), "Certificate does not exist");
        certificates[tokenId].isRevoked = true;
        emit CertificateRevoked(tokenId);
    }

    function getCertificate(uint256 tokenId) public view returns (CertificateData memory) {
        require(_ownerOf(tokenId) != address(0), "Certificate does not exist");
        return certificates[tokenId];
    }
}