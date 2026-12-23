import base58

decoded = base58.b58decode('iaPkqst7ig3Q7HQdnxYcYgUGyKsQXxFKckx6')
print(decoded)
print(decoded.hex())      # Hex representation
print(list(decoded))      # List of integers

