import random
secret = random.randint(1,100)
attamts = 0
guess = None
print("Guess the number:-")
while guess != secret:
    guess = int(input("enter your guessed number:-"))
    attamts += 1
    if guess < secret:
        print("higher")
    elif guess > secret:
        print("lower")
    
print("currect you guess")
print(attamts)


