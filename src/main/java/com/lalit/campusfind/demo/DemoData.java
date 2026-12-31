package com.lalit.campusfind.demo;

import com.lalit.campusfind.entity.*;
import com.lalit.campusfind.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.LocalDate;
import java.time.ZoneId;

/**
 * Made-up people and items for the public demo, put back every night.
 * WARNING: with campusfind.demo-mode=true, everything in the database is deleted at 3 AM.
 */
@Configuration
@EnableScheduling
@RequiredArgsConstructor
@ConditionalOnProperty(name = "campusfind.demo-mode", havingValue = "true")
public class DemoData implements ApplicationRunner {

    private final UserRepository userRepository;
    private final LostItemRepository lostItemRepository;
    private final FoundItemRepository foundItemRepository;
    private final ClaimRepository claimRepository;
    private final PhotoRepository photoRepository;
    private final PasswordEncoder passwordEncoder;
    private final TransactionTemplate transaction;

    @Override
    public void run(ApplicationArguments args) {
        if (userRepository.count() == 0) {
            reset();
        }
    }

    @Scheduled(cron = "0 0 3 * * *", zone = "Asia/Kolkata")
    public void reset() {
        transaction.executeWithoutResult(status -> {
            claimRepository.deleteAllInBatch();
            lostItemRepository.deleteAllInBatch();
            foundItemRepository.deleteAllInBatch();
            photoRepository.deleteAllInBatch();
            userRepository.deleteAllInBatch();
            fill();
        });
    }

    private void fill() {
        User demo = user("Demo Student", "demo@campusfind.test", "00000 00001");
        User meera = user("Meera Joshi", "meera@campusfind.test", "00000 00002");
        User kabir = user("Kabir Anand", "kabir@campusfind.test", "00000 00003");
        User zoya = user("Zoya Khan", "zoya@campusfind.test", "00000 00004");

        lost(demo, Category.HEADPHONES, "Blue over-ear headphones", "Blue headphones with a scratch on the left cup and a sun sticker.", "Library, second floor", 2);
        lost(meera, Category.BOTTLE, "Yellow steel bottle", "Yellow steel water bottle with a dent near the base.", "Sports ground", 1);
        lost(kabir, Category.KEYS, "Hostel room keys", "Two keys on a round ring with an orange tag.", "Canteen", 3);
        lost(zoya, Category.UMBRELLA, "Orange umbrella", "Long orange umbrella with a curved wooden handle.", "Main gate bus stop", 4);
        lost(meera, Category.BOOK, "Data Structures notebook", "Teal notebook, half filled, with my roll number on the last page.", "Block C, room 204", 5);
        lost(kabir, Category.GLASSES, "Round black glasses", "Black round frame in no case. I need these for class.", "Auditorium", 2);
        lost(zoya, Category.ID_CARD, "College ID card", "ID card on a yellow lanyard.", "Parking", 0);
        lost(demo, Category.WALLET, "Brown wallet", "Brown leather wallet with a metro card inside.", "Canteen", 6);

        FoundItem headphones = found(zoya, Category.HEADPHONES, "Headphones, blue", "Blue over-ear headphones left on a reading table.", "Library, second floor", 1, "What sticker is on them?");
        found(kabir, Category.BOTTLE, "Steel water bottle", "Yellow steel bottle, found by the cricket nets.", "Sports ground", 0, "Where is the dent?");
        found(meera, Category.KEYS, "Bunch of keys", "Two keys on a round ring, on the counter.", "Canteen", 3, "What colour is the tag?");
        found(demo, Category.UMBRELLA, "Long umbrella", "Orange umbrella with a wooden handle, left on the bench.", "Main gate bus stop", 4, "What is carved on the handle?");
        found(zoya, Category.BAG, "Teal backpack", "Teal backpack with an orange front pocket. I did not open it.", "Block A staircase", 1, "What is in the front pocket?");
        found(kabir, Category.PHONE, "Phone in a yellow case", "Locked phone in a yellow case, handed to the guard room.", "Parking", 0, "What is on the lock screen?");
        found(meera, Category.BOOK, "Maths textbook", "Engineering maths, second semester, with pencil notes.", "Library, ground floor", 7, "What name is on the first page?");

        FoundItem returned = found(kabir, Category.WALLET, "Black wallet", "Small black wallet with a photo inside.", "Hostel mess", 8, "Who is in the photo?");
        returned.setStatus(ItemStatus.RETURNED);
        claim(returned, zoya, "My grandmother, in a green sari.", ClaimStatus.ACCEPTED);

        // Gives the demo account one claim to decide
        FoundItem glasses = found(demo, Category.GLASSES, "Glasses with a round frame", "Black round glasses, under a seat in row F.", "Auditorium", 1, "Is there anything written on the frame?");
        claim(glasses, kabir, "Yes, a small 48 on the inside of the left arm.", ClaimStatus.PENDING);
        claim(headphones, meera, "A star sticker, I think.", ClaimStatus.REJECTED);
    }

    private User user(String name, String email, String phone) {
        return userRepository.save(User.builder().fullName(name).email(email).phone(phone)
                .password(passwordEncoder.encode("campusfind-demo")).build());
    }

    private void lost(User user, Category category, String name, String description, String place, int daysAgo) {
        lostItemRepository.save(LostItem.builder().user(user).category(category).itemName(name).description(description)
                .locationLost(place).dateLost(today().minusDays(daysAgo)).status(ItemStatus.OPEN).build());
    }

    private FoundItem found(User user, Category category, String name, String description, String place, int daysAgo, String question) {
        return foundItemRepository.save(FoundItem.builder().user(user).category(category).itemName(name).description(description)
                .locationFound(place).dateFound(today().minusDays(daysAgo)).secretQuestion(question).status(ItemStatus.OPEN).build());
    }

    private void claim(FoundItem item, User claimant, String answer, ClaimStatus status) {
        claimRepository.save(Claim.builder().foundItem(item).claimant(claimant).answer(answer).status(status).build());
    }

    private LocalDate today() {
        return LocalDate.now(ZoneId.of("Asia/Kolkata"));
    }
}
