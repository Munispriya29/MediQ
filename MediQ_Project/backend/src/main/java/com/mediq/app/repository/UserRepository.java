package com.mediq.app.repository;

import com.mediq.app.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional; // Don't forget this import!

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // This allows the AuthController to verify credentials
    Optional<User> findFirstByUsername(String username);
}