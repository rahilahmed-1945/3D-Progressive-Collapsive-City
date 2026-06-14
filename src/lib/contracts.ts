export const GOVERNANCE_DAO_ADDRESS = '0xd9145CCE52D386f254917e481eB44e9943F39138';

export const GOVERNANCE_DAO_ABI = [
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_proposalId",
        "type": "uint256"
      },
      {
        "internalType": "bool",
        "name": "support",
        "type": "bool"
      }
    ],
    "name": "vote",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
] as const;

// Helper to map our string IDs to uint256 for the contract
export const proposalIdToUint = (id: string): bigint => {
  switch (id) {
    case 'green_energy': return BigInt(1);
    case 'industrial_expansion': return BigInt(2);
    case 'corrupt_spending': return BigInt(3);
    default: return BigInt(99);
  }
};
